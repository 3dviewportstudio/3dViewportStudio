import { AbsoluteFill, Easing } from "remotion";
import { alpha, mix } from "../../theme/color";
import { Backs, Burst, Draw, type FilmProps, Item, Label, OUT, Shade, WaveWipe, Words, bounce, clamp, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const BLUE = "#1F4FB5", PALE = "#DCEBFA", SUN = "#F5BC62", WHITE = "#ffffff", NAVY = "#122E6B", COFFEE = "#5A321C", CREAM = "#FFF6E5";
const CALM = 32;

/** Reloj gigante: las agujas corren con "café caliente" y se calman con "sin prisas". */
const Clock: React.FC<FilmProps> = ({ f }) => {
  const turn = f < CALM ? f * 34 : CALM * 34 + 200 * go(f, CALM, 30, OUT) + (f - CALM) * 0.5;
  const r = 440 * (0.94 + 0.06 * bounce(f, 0)) * (1 + wobble(f, CALM) * 0.05);
  return (
    <g transform={`translate(540 1060) rotate(${wobble(f, CALM) * 4})`}>
      <circle r={r + 34} fill={BLUE} /><circle r={r} fill={CREAM} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-9} y={-r + 24} width={18} height={i % 3 ? 34 : 64} rx={9} fill={BLUE} transform={`rotate(${i * 30})`} />)}
      {f < CALM + 14 ? [1, 2, 3].map((i) => <path key={i} d={`M0 0L0 ${-r * 0.86}`} stroke={SUN} strokeWidth={30} opacity={0.4 / i} transform={`rotate(${turn - i * 13})`} strokeLinecap="round" />) : null}
      <path d={`M0 0V${-r * 0.55}`} stroke={NAVY} strokeWidth={34} strokeLinecap="round" transform={`rotate(${turn / 12 + 280})`} />
      <path d={`M0 0V${-r * 0.86}`} stroke={NAVY} strokeWidth={22} strokeLinecap="round" transform={`rotate(${turn})`} />
    </g>
  );
};
const Steam: React.FC<FilmProps & { x: number; y: number; h: number }> = ({ f, x, y, h }) => (
  <Draw style={{ filter: "blur(9px)" }}>
    {[-1, 0, 1].map((k) => {
      const points = Array.from({ length: 15 }, (_, i) => `${x + k * 105 + Math.sin(i * 0.55 - f * 0.16 + k * 2) * (8 + i * 3)},${y - (i / 14) * h * (k ? 0.8 : 1)}`);
      return <g key={k}>{points.slice(1).map((p, i) => <path key={i} d={`M${points[i]}L${p}`} stroke={WHITE} strokeWidth={34 + i * 1.5} strokeLinecap="round" opacity={0.75 * Math.sin(((i + 1) / 15) * Math.PI)} />)}</g>;
    })}
  </Draw>
);
const HookBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: SUN }}>
    <Draw>
      {Array.from({ length: 16 }, (_, i) => <path key={i} d="M540 1060L380 -900H700Z" fill={WHITE} opacity={0.13} transform={`rotate(${i * 22.5 + f * 0.5} 540 1060)`} />)}
      <Clock f={f} />
    </Draw>
  </AbsoluteFill>
);

const WallBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: PALE }}>
    <Draw>
      {[0, 1, 2].map((i) => <circle key={i} cx={500} cy={1130} r={430 + i * 150 + Math.sin(f * 0.16 - i) * 14} fill={WHITE} opacity={0.42 - i * 0.1} />)}
      <rect y={1535} width={1080} height={400} fill={mix(PALE, BLUE, 0.22)} />
    </Draw>
  </AbsoluteFill>
);
/** Media taza cortada: pared de fuera, hueco, pared de dentro y el calor rebotando en el café. */
const CUT = 415;
const leftAt = (y: number) => 134 + (y - 260) * 0.12;
const shell = (inset: number, bottom: number, top = 236) => `M${CUT} ${top + 14}Q${260 + inset * 0.4} ${top + 10} ${leftAt(top) + inset} ${top - 6}L${leftAt(bottom - 60) + inset} ${bottom - 60}Q${leftAt(bottom) + inset + 6} ${bottom} ${leftAt(bottom) + inset + 60} ${bottom + 4}Q${(CUT + leftAt(bottom) + inset + 60) / 2} ${bottom + 12} ${CUT} ${bottom + 12}Z`;
const Section: React.FC<FilmProps> = ({ f }) => {
  const open = go(f, 99, 13) * (1 - go(f, 153, 9));
  if (open <= 0) return null;
  const edge = lerp(100, CUT, open);
  return (
    <>
      <clipPath id="corte"><rect x={90} y={200} width={edge - 90} height={800} /></clipPath>
      <g clipPath="url(#corte)">
        <path d={shell(0, 968)} fill="#8FA0B5" /><path d={shell(12, 956)} fill="#DDE5EE" />
        <path d={shell(26, 942)} fill={WHITE} />
        <path d={shell(78, 890)} fill="#8FA0B5" /><path d={shell(90, 878)} fill="#DDE5EE" />
        <path d={shell(106, 862)} fill={COFFEE} /><path d={shell(106, 862)} fill="url(#calor)" />
        <linearGradient id="calor" x1="0" x2="1"><stop offset="0" stopColor="#FF8A3C" stopOpacity={0.25} /><stop offset="1" stopColor="#FF8A3C" stopOpacity={0.85} /></linearGradient>
        <rect x={100} y={228} width={330} height={52} fill="#DDE5EE" opacity={0} />
        {Array.from({ length: 9 }, (_, i) => {
          const y = 330 + i * 56;
          const t = ((f * 0.055 + rnd(`h${i}`, 0, 1)) % 1) * 2;
          const wall = leftAt(y) + 128;
          const x = lerp(CUT + 20, wall, t < 1 ? t : 2 - t);
          const hit = Math.max(0, 1 - Math.abs(t - 1) * 5);
          return (
            <g key={i}>
              <circle cx={x} cy={y - Math.abs(t - 1) * 22} r={13 + hit * 5} fill="#FFC14D" />
              <path d={`M${wall - 16} ${y - 30}Q${wall - 26} ${y} ${wall - 16} ${y + 30}`} stroke="#FF7A2E" strokeWidth={9} fill="none" strokeLinecap="round" opacity={hit} />
            </g>
          );
        })}
      </g>
      <path d={`M${edge} 236V984`} stroke={SUN} strokeWidth={10} strokeLinecap="round" opacity={open < 1 ? 1 : 0.85} />
    </>
  );
};

const LidBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 1250px, ${BLUE}, ${NAVY} 1000px)` }}>
    <Draw>{[0, 1, 2, 3].map((i) => <circle key={i} cx={545} cy={1290} r={(560 + ((f * 7 + i * 170) % 680))} fill="none" stroke={PALE} strokeWidth={5} opacity={0.22} />)}</Draw>
  </AbsoluteFill>
);
/** Gotas que saltan por la abertura; al cerrarse la tapa rebotan fuera. */
const SNAP = 187;
const Drops: React.FC<FilmProps> = ({ f }) => (
  <Draw>
    {Array.from({ length: 11 }, (_, i) => {
      const born = 173 + i * 0.9;
      const t = f - born;
      const vx = rnd(`dx${i}`, -9, 9), up = rnd(`du${i}`, 30, 42);
      const lands = (up * 2) / 4.2;
      if (t < 0) return null;
      const after = t - lands;
      const x = 550 + vx * t;
      const y = after < 0 ? 1290 - up * t + 2.1 * t * t : 1290 + vx * 2 - 15 * after + 2.1 * after * after;
      if (y > 2000) return null;
      const r = rnd(`dr${i}`, 14, 26) * (after > 0 ? 0.7 : 1);
      return <g key={i}><circle cx={x} cy={y} r={r} fill={COFFEE} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#C98F63" /></g>;
    })}
    {f >= SNAP ? <ellipse cx={550} cy={1290} rx={go(f, SNAP, 18, OUT) * 640} ry={go(f, SNAP, 18, OUT) * 440} fill="none" stroke={SUN} strokeWidth={30 * (1 - go(f, SNAP, 18, OUT))} /> : null}
    <Burst f={f} at={SNAP} x={550} y={1290} r={330} color={SUN} width={18} n={12} />
  </Draw>
);

const GripBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: SUN }}>
    <Draw>
      <circle cx={640} cy={1230} r={470 * bounce(f, 224, 14) + Math.sin(f * 0.2) * 12} fill={CREAM} opacity={0.75} />
      <circle cx={640} cy={1230} r={620 * bounce(f, 227, 14) + Math.sin(f * 0.2 - 1) * 16} fill="none" stroke={CREAM} strokeWidth={10} strokeDasharray="6 44" strokeLinecap="round" transform={`rotate(${f} 640 1230)`} />
    </Draw>
  </AbsoluteFill>
);
const HANDLE = "M690 262C790 250 892 300 890 440C888 590 820 690 676 704";
const GRAB = 252;
const SKIN = "#D99B72", SKIN2 = "#BF7F58";
const handX = (f: number) => (1 - go(f, GRAB - 9, 9, OUT)) * 620 + go(f, 285, 9, Easing.in(Easing.quad)) * 700;
const Palm: React.FC<FilmProps> = ({ f }) => (
  <g transform={`translate(${handX(f)} 0)`}>
    <path d="M1030 420L1500 520V900L1010 690Z" fill={BLUE} /><path d="M1010 400L1090 412V715L995 690Z" fill={WHITE} />
    <rect x={840} y={300} width={215} height={400} rx={90} fill={SKIN2} />
  </g>
);
const Fingers: React.FC<FilmProps> = ({ f }) => {
  const curl = go(f, GRAB - 2, 7, OUT);
  return (
    <g transform={`translate(${handX(f)} 0)`}>
      {[0, 1, 2, 3].map((i) => {
        const tip = lerp(880, 752 + Math.abs(i - 1.2) * 12, clamp(curl * 1.6 - i * 0.2));
        return <g key={i}><rect x={tip} y={322 + i * 84} width={1010 - tip} height={80} rx={40} fill={SKIN} stroke={SKIN2} strokeWidth={6} /><rect x={tip + 12} y={340 + i * 84} width={34} height={44} rx={17} fill="#F3C6A8" /></g>;
      })}
      <rect x={800} y={240} width={220} height={78} rx={39} fill={SKIN} stroke={SKIN2} strokeWidth={6} transform={`rotate(${lerp(30, -9, curl)} 1000 270)`} />
    </g>
  );
};

export const Tazuro: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 560, y: 1080, s: 860 }, [
    { at: 84, len: 14, x: 560, y: 1075, s: 980 },
    { at: 158, len: 16, x: 540, y: 1310, s: 1240 },
    { at: 213, len: 14, x: 230, y: 1255, s: 1400 },
    { at: 286, len: 15, x: 540, y: 985, s: 900 },
  ]);
  const lift = go(f, GRAB + 9, 14, Easing.inOut(Easing.quad)) * (1 - go(f, 284, 10));
  const tapa = f < 166 ? 0 : f < 184 ? Math.min(14, (f - 164) * 1.15) : f < 189 ? 14 + (f - 183) : f < 213 ? 19 : Math.min(29, 20 + (f - 213) * 0.82);
  const src = f < 32 ? shot("taza", "giro", Math.min(39, 8 + f)) : f < 84 ? shot("taza", "vaiven", sway(f - 32)) : f >= 160 && f < 226 ? shot("taza", "tapa", tapa) : shot("taza", "tapa", 0);
  const trace = go(f, 231, 16, Easing.inOut(Easing.quad));
  const land = bounce(f, -4, 12, 130);
  return (
    <AbsoluteFill style={{ background: SUN, overflow: "hidden" }}>
      <Backs f={f} wipe={WaveWipe} color={COFFEE} scenes={[<HookBack f={f} />, <WallBack f={f} />, <LidBack f={f} />, <GripBack f={f} />]} />
      {f < 160 ? <Shade x={pose.x - 60} y={pose.y + pose.s * 0.482} w={pose.s * 0.75} color={NAVY} o={0.45} /> : null}
      {f < 88 ? <Steam f={f} x={530} y={735} h={420} /> : null}
      <Words f={f} y={262} out={28} lines={[{ t: "Café", at: -5, color: BLUE, size: 220 }, { t: "caliente", at: 8, color: BLUE, size: 220 }]} />
      <Words f={f} y={262} out={82} lines={[{ t: "sin", at: 30, color: WHITE, size: 220 }, { t: "prisas", at: 36, color: BLUE, size: 220 }]} shadow={alpha(NAVY, 0.18)} />
      <Item
        pose={{ ...pose, x: pose.x + lift * 40, y: pose.y - lift * 60 + (f < 84 ? (1 - land) * -60 : 0), s: pose.s * (1 + wobble(f, SNAP) * 0.02 + wobble(f, GRAB) * 0.02), r: lift * -8 + wobble(f, SNAP) * 1.2 }}
        src={src}
        under={f > GRAB - 12 && f < 296 ? <Palm f={f} /> : undefined}
        over={
          <>
            {f > 98 && f < 164 ? <Section f={f} /> : null}
            {f > 230 && f < 286 ? <path d={HANDLE} fill="none" stroke={WHITE} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${trace} 2`} opacity={(1 - go(f, 250, 6)) * 0.95} transform="translate(26 0)" /> : null}
            {f > GRAB - 12 && f < 296 ? <Fingers f={f} /> : null}
          </>
        }
      />
      <Words f={f} y={262} out={156} lines={[{ t: "Doble pared", at: 97, color: BLUE, size: 190 }, { t: "de acero", at: 112, color: NAVY, size: 190 }]} />
      {f > 108 && f < 166 ? [1, 2].map((i) => {
        const k = bounce(f, 108 + i * 7) * (1 - go(f, 153, 6));
        const x = 162 + (i - 1) * 46, y = 1290 - (i - 1) * 190;
        return <Label key={i} x={x + (i === 1 ? 0 : 62)} y={y} text={String(i)} k={k} bg={SUN} fg={NAVY} size={54} />;
      }) : null}
      {f > 170 && f < 226 ? <Drops f={f} /> : null}
      <Words f={f} y={262} out={214} lines={[{ t: "Tapa", at: 166, color: WHITE, size: 250 }, { t: "antigoteo", at: 177, color: SUN, size: 250 }]} />
      <Words f={f} y={262} out={288} lines={[{ t: "Asa", at: 228, color: BLUE, size: 205 }, { t: "cómoda", at: 240, color: BLUE, size: 205 }]} />
    </AbsoluteFill>
  );
};
