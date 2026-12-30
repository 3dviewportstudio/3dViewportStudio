import { AbsoluteFill, Easing, staticFile } from "remotion";
import { mix } from "../../theme/color";
import { Backs, Burst, Draw, type FilmProps, Item, OUT, Shade, TwistWipe, Words, bounce, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const INK = "#06363C", DEEP = "#0B4A52", TEAL = "#17707A", MINT = "#7FE0CC", PALE = "#D3F5EC", CREAM = "#FFF1E3", CORAL = "#FF6B4A", WHITE = "#ffffff", SAND = "#FFDDA6", ROPE = "#0E5A63";
const SEASON = 37;
const at0 = (deg: number, r: number) => `rotate(${deg}) translate(0 ${-r})`;

const Palm: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M-10 10Q18 -120 -6 -250L16 -250Q46 -110 22 10Z" fill="#B8734A" />
    <g transform={`translate(4 -250) rotate(${Math.sin(f * 0.13) * 5})`}>
      {[-165, -120, -62, -15, 25].map((a) => <path key={a} d="M0 0Q70 -46 158 12Q78 8 0 0Z" fill={a % 2 ? "#1E9C84" : TEAL} transform={`rotate(${a})`} />)}
      <circle cx={-10} cy={10} r={15} fill="#8A4B2C" /><circle cx={16} cy={12} r={15} fill="#8A4B2C" />
    </g>
  </g>
);
const Parasol: React.FC = () => (
  <g transform="rotate(9)">
    <rect x={-6} y={-200} width={12} height={215} fill={WHITE} />
    <path d="M-125 -165A125 112 0 0 1 125 -165Z" fill={CORAL} /><path d="M-48 -165Q-40 -262 0 -277Q40 -262 48 -165Z" fill={WHITE} />
  </g>
);
const Pine: React.FC<{ snow?: boolean; c?: string }> = ({ snow = true, c = TEAL }) => (
  <g>
    <rect x={-13} y={-50} width={26} height={62} fill="#7A4A32" />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${-40 - i * 66})`}><path d={`M${-96 + i * 20} 0L0 -120L${96 - i * 20} 0Z`} fill={c} />{snow ? <path d="M-27 -86L0 -120L27 -86Q12 -72 0 -88Q-13 -72 -27 -86Z" fill={WHITE} /> : null}</g>)}
  </g>
);
const Snowman: React.FC = () => (
  <g>
    <circle cy={-50} r={66} fill={WHITE} /><circle cy={-146} r={46} fill={WHITE} />
    <path d="M-44 -116Q0 -92 44 -116L40 -98Q0 -76 -40 -98Z" fill={CORAL} /><path d="M22 -110l18 52h-24z" fill={CORAL} />
    <circle cx={-15} cy={-155} r={6} fill={INK} /><circle cx={17} cy={-155} r={6} fill={INK} /><path d="M2 -146l46 9l-46 7z" fill="#FF9A3D" />
    <rect x={-46} y={-194} width={92} height={13} rx={6} fill={INK} /><rect x={-30} y={-244} width={60} height={54} rx={8} fill={INK} />
  </g>
);

/** Un planeta con medio verano y medio invierno: con "en invierno" da media vuelta. */
const PR = 660, PY = 2085;
const PlanetBack: React.FC<FilmProps> = ({ f }) => {
  const t = go(f, SEASON, 17, Easing.bezier(0.6, 0, 0.2, 1.12));
  const turn = -8 + f * 0.17 + t * 180;
  return (
    <AbsoluteFill style={{ background: mix("#A9EEDF", DEEP, Math.min(1, Math.max(0, t))) }}>
      <Draw>
        {Array.from({ length: 34 }, (_, i) => {
          const y = (rnd(`sy${i}`, 0, 1700) + f * rnd(`sv${i}`, 6, 13)) % 1750;
          return <circle key={i} cx={rnd(`sx${i}`, 0, 1080) + Math.sin(f * 0.1 + i) * 18} cy={y} r={rnd(`sr${i}`, 5, 13)} fill={WHITE} opacity={t * 0.85} />;
        })}
        <g transform={`translate(540 ${PY}) rotate(${turn})`}>
          <g transform={at0(29, 1330)}>
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-9} y={-222} width={18} height={56} rx={9} fill={CORAL} transform={`rotate(${i * 30 + f * 1.6})`} />)}
            <circle r={142} fill={CORAL} />
          </g>
          <g transform={at0(-24, 1190)}><g fill={WHITE}><circle r={52} /><circle cx={-62} cy={16} r={36} /><circle cx={60} cy={14} r={40} /><rect x={-96} y={10} width={196} height={44} rx={22} /></g></g>
          <g transform={at0(207, 1330)}><path d="M30 -130A130 130 0 1 0 110 70A110 110 0 0 1 30 -130Z" fill={CREAM} /></g>
          <circle r={PR} fill={SAND} />
          <path d={`M${-PR} 0A${PR} ${PR} 0 0 0 ${PR} 0Z`} fill={WHITE} />
          <path d={`M${-PR} 0Q-330 -90 0 0T${PR} 0A${PR} ${PR} 0 0 1 ${PR * 0.9} ${-PR * 0.43}Q300 -260 0 -220T${-PR * 0.9} ${-PR * 0.43}A${PR} ${PR} 0 0 1 ${-PR} 0Z`} fill="#33B8AE" />
          <g transform={at0(-33, PR)}><Palm f={f} /></g>
          <g transform={at0(-46, PR - 4)}><g transform="scale(.75)"><Palm f={f + 9} /></g></g>
          <g transform={at0(33, PR)}><Parasol /></g>
          <g transform={at0(-15, PR)}><circle cy={-32} r={38} fill={WHITE} /><path d="M0 -70A38 38 0 0 1 33 -13L0 -32Z" fill={CORAL} /><path d="M0 6A38 38 0 0 1 -33 -51L0 -32Z" fill={MINT} /></g>
          <g transform={at0(147, PR)}><Pine /></g><g transform={at0(134, PR - 4)}><g transform="scale(.75)"><Pine /></g></g>
          <g transform={at0(213, PR)}><Snowman /></g><g transform={at0(227, PR)}><g transform="scale(.9)"><Pine /></g></g>
        </g>
      </Draw>
    </AbsoluteFill>
  );
};

/** Espuma y pompas para "se limpia fácil". */
const SPLIT = 105, JOIN = 150;
const FoamBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${MINT}, ${PALE})` }}>
    <Draw>
      <circle cx={540} cy={1130} r={bounce(f, 92, 14) * 500 + wobble(f, SPLIT) * 40 + wobble(f, JOIN) * 40} fill={WHITE} opacity={0.55} />
      {Array.from({ length: 26 }, (_, i) => {
        const v = rnd(`bv${i}`, 7, 15), r = rnd(`br${i}`, 14, 58);
        const y = 2050 - ((rnd(`by${i}`, 0, 2200) + (f - 84) * v) % 2200), x = rnd(`bx${i}`, 0, 1080) + Math.sin(f * 0.12 + i) * 22;
        return <g key={i}><circle cx={x} cy={y} r={r} fill={WHITE} opacity={0.35} /><circle cx={x} cy={y} r={r} fill="none" stroke={WHITE} strokeWidth={5} /><path d={`M${x - r * 0.6} ${y - r * 0.1}A${r * 0.62} ${r * 0.62} 0 0 1 ${x - r * 0.1} ${y - r * 0.6}`} stroke={WHITE} strokeWidth={8} fill="none" strokeLinecap="round" /></g>;
      })}
      {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={i * 92} cy={1800 + Math.sin(f * 0.13 + i * 1.3) * 22 + (i % 3) * 18} r={150} fill={WHITE} />)}
    </Draw>
  </AbsoluteFill>
);
const Shine: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => <path d="M0 -70Q9 -9 70 0Q9 9 0 70Q-9 9 -70 0Q-9 -9 0 -70Z" fill={WHITE} transform={`translate(${x} ${y}) scale(${Math.max(0, k)}) rotate(${k * 40})`} />;

/** Tirolina: la botella va colgada de su aro y el paisaje pasa por debajo. */
const ropeY = (x: number) => 668 + x * 0.13;
const HILLS = ["#FFC2AC", "#FF9D83", TEAL];
const ZipBack: React.FC<FilmProps> = ({ f }) => {
  const t = f - 158;
  const hill = (layer: number) => {
    const move = t * [7, 15, 28][layer]!, base = [1190, 1390, 1610][layer]!, amp = [170, 120, 60][layer]!;
    const pts = Array.from({ length: 41 }, (_, i) => { const x = i * 27, u = (x + move) / [260, 210, 240][layer]!; return `${x},${base - Math.abs(Math.sin(u)) * amp - Math.sin(u * 0.37) * amp * 0.5}`; });
    return <polygon points={`${pts.join(" ")} 1080,1920 0,1920`} fill={HILLS[layer]} />;
  };
  const items = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Draw>
        <circle cx={210} cy={1060} r={150} fill={SAND} />
        {hill(0)}{hill(1)}
        {items.map((i) => {
          const x = 90 + i * 330 - t * 28;
          if (x < -260 || x > 1340) return null;
          return <g key={i} transform={`translate(${x} ${1640 + (i % 2) * 20}) scale(1.25)`}>{i % 4 === 0 ? <Palm f={f} /> : i % 4 === 1 ? <Parasol /> : i % 4 === 2 ? <Pine snow={false} c="#1E9C84" /> : <g><path d="M-130 10L0 -170L130 10Z" fill={CORAL} /><path d="M-36 10L0 -170L36 10Z" fill={INK} /><path d="M0 -170L-130 10h34Z" fill="#E2502F" /></g>}</g>;
        })}
        {hill(2)}
        {Array.from({ length: 7 }, (_, i) => { const x = 1300 - ((t * 60 + i * 390) % 2000); return <rect key={i} x={x} y={860 + rnd(`l${i}`, 0, 620)} width={180} height={9} rx={5} fill={WHITE} opacity={0.75} />; })}
        <path d={`M-40 ${ropeY(-40)}L1120 ${ropeY(1120)}`} stroke={ROPE} strokeWidth={13} />
      </Draw>
    </AbsoluteFill>
  );
};
const HANG = { x: 610, y: ropeY(610) + 185 };
const Pulley: React.FC<FilmProps & { front?: boolean; angle: number; to: number }> = ({ f, front, angle, to }) => {
  // Llega por la derecha, el lado de la correa, para no cruzar la botella.
  const x = to + (1 - go(f, 159, 12, OUT)) * 700;
  const y = ropeY(x);
  return (
    <Draw>
      <g transform={`translate(${x} ${y})`}>
        {front ? null : <>
          <g transform={`rotate(${angle * 0.35})`}><path d="M-34 -30H34L14 84H-14Z" fill={INK} /></g>
          {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 34} -27) rotate(${f * 40})`}><circle r={33} fill={CORAL} /><circle r={12} fill={INK} /><path d="M0 -26V26M-26 0H26" stroke={WHITE} strokeWidth={6} /></g>)}
        </>}
        <g transform={`rotate(${angle * 0.35})`}>
          <path d={front ? "M0 212A38 38 0 0 0 38 174V104A38 38 0 0 0 0 66" : "M0 212A38 38 0 0 1 -38 174V104A38 38 0 0 1 0 66"} fill="none" stroke="#C9D3D6" strokeWidth={17} />
          <path d={front ? "M0 212A38 38 0 0 0 38 174V104" : "M-38 174V104A38 38 0 0 1 0 66"} fill="none" stroke={WHITE} strokeWidth={5} />
        </g>
      </g>
    </Draw>
  );
};

/** Las cuatro ondas de acero se encienden una a una y cruzan la pantalla como olas. */
const RIDGES = [0.698, 0.768, 0.838, 0.905];
const HITS = [240, 247, 255, 262];
const ridgeY = (i: number, y: number, s: number) => y + (RIDGES[i]! - 0.5) * s;
const WavesBack: React.FC<FilmProps & { y: number; s: number }> = ({ f, y, s }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 1200px, ${TEAL}, ${INK} 1100px)` }}>
    <Draw>
      {RIDGES.map((_, i) => {
        const k = go(f, HITS[i]!, 12, OUT);
        if (k <= 0) return null;
        const cy = ridgeY(i, y, s), pulse = 1 + wobble(f, HITS[i]!, 0.8, 0.1) * 0.8 + wobble(f, 270, 0.8, 0.1) * 0.8;
        const line = (dy: number) => Array.from({ length: 55 }, (_, j) => `${j * 20},${cy + dy + Math.sin(j * 0.42 + f * 0.24 * (i % 2 ? 1 : -1) + i) * 25 * pulse}`).join(" ");
        return <g key={i} style={{ clipPath: `inset(-200px ${540 - k * 560}px -200px ${540 - k * 560}px)` }}><polyline points={line(0)} fill="none" stroke={[MINT, CORAL, MINT, CORAL][i]} strokeWidth={46} strokeLinecap="round" /><polyline points={line(-10)} fill="none" stroke={WHITE} strokeWidth={7} opacity={0.6} /></g>;
      })}
    </Draw>
  </AbsoluteFill>
);

export const Sorbalia: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 560, y: 1052, s: 850 }, [
    { at: 86, len: 13, x: 560, y: 1110, s: 850 },
    { at: 160, len: 12, x: 540, y: 1200, s: 860 },
    { at: 222, len: 13, x: 565, y: 755, s: 1700 },
    { at: 285, len: 15, x: 540, y: 1025, s: 810 },
  ]);
  // Colgada: el aro (0,765 · 0,315 de la foto) se queda en el mosquetón y la botella se balancea debajo.
  const hung = go(f, 160, 11) * (1 - go(f, 223, 11));
  const angle = -25 + Math.sin((f - 171) * 0.2) * 7 + wobble(f, 172, 0.42, 0.07) * 16;
  const rad = (angle * Math.PI) / 180, dx = 0.262 * 860, dy = -0.185 * 860;
  const hang = { x: HANG.x - (dx * Math.cos(rad) - dy * Math.sin(rad)), y: HANG.y - (dx * Math.sin(rad) + dy * Math.cos(rad)) };
  const land = bounce(f, -4, 12, 130);
  const hop = f >= SEASON && f < SEASON + 18 ? Math.sin(((f - SEASON) / 18) * Math.PI) * 95 : 0;
  const open = 15 * go(f, SPLIT - 9, 10, OUT) * (1 - go(f, JOIN - 9, 9, Easing.in(Easing.quad)));
  // El vaivén frena hasta quedar de frente en el 95, la misma postura con la que empiezan las piezas.
  const u = f - 32, calm = u < 39 ? u : u - (u - 39) ** 2 / 48;
  const apart = f >= 95 && f < 160;
  const hit = wobble(f, SPLIT) * 0.02 + wobble(f, JOIN) * 0.04 + HITS.reduce((a, h) => a + wobble(f, h) * 0.008, 0);
  const src = f < 32 ? shot("botella", "giro", Math.min(39, 8 + f)) : f < 95 ? shot("botella", "vaiven", 45 - sway(calm)) : apart ? shot("botella", "piezas", Math.round(open)) : f < 218 ? shot("botella", "piezas", 0) : undefined;
  const big = f >= 95 && f < 218 ? 1.5 : 1;
  const x = lerp(pose.x, hang.x, hung), y = lerp(pose.y, hang.y, hung) + (open / 15) * 50;
  const s = pose.s * (1 + hit) * (1 - (open / 15) * 0.1);
  const lean = hung * rad, to = f < 172 ? x + s * (0.262 * Math.cos(lean) + 0.185 * Math.sin(lean)) : HANG.x;
  return (
    <AbsoluteFill style={{ background: "#A9EEDF", overflow: "hidden" }}>
      <Backs f={f} wipe={TwistWipe} color={CORAL} scenes={[<PlanetBack f={f} />, <FoamBack f={f} />, <><ZipBack f={f} />{f >= 200 ? <Pulley f={f} angle={angle + 25} to={to} /> : null}</>, <WavesBack f={f} y={pose.y} s={pose.s} />]} />
      {f < 90 ? <Shade x={545} y={1455} w={430 - hop} color={INK} o={0.4} /> : null}
      <Words f={f} y={262} out={SEASON - 6} lines={[{ t: "Fresquita", at: -5, color: INK, size: 205 }, { t: "en verano", at: 9, color: "#C93A18", size: 205 }]} />
      <Words f={f} y={262} out={82} lines={[{ t: "Calentita", at: SEASON + 2, color: WHITE, size: 205 }, { t: "en invierno", at: SEASON + 13, color: MINT, size: 205 }]} />
      {/* La polea se queda con la cuerda: el telón se las lleva juntas y la botella sigue sola. */}
      {f > 157 && f < 200 ? <Pulley f={f} angle={angle + 25} to={to} /> : null}
      {/* Los estallidos van detrás de la botella y por debajo del texto. */}
      {f > SPLIT - 6 && f < 166 ? <Draw><Burst f={f} at={SPLIT} x={540} y={1090} r={440} color={CORAL} width={16} n={16} /><Burst f={f} at={JOIN} x={540} y={1090} r={440} color={INK} width={18} n={16} /></Draw> : null}
      {f > 236 && f < 290 ? <Draw>{HITS.map((h, i) => <Burst key={i} f={f} at={h} x={540} y={ridgeY(i, pose.y, pose.s)} r={470} color={WHITE} width={13} n={10} />)}</Draw> : null}
      {src ? <Item pose={{ x, y: y - hop + (f < 84 ? (1 - land) * -80 : 0), s: s * big, r: hung * angle + (f < 90 ? Math.sin((hop / 95) * Math.PI) * 5 : 0) }} src={src} /> : <Item pose={{ x, y, s, r: hung * angle + Math.sin(f * 0.16) * 1.1 * (1 - go(f, 285, 10)) }} src={staticFile("products/ejemplo-sorbalia.png")} />}
      {f > 157 && f < 224 ? <Pulley f={f} angle={angle + 25} to={to} front /> : null}
      {f > SPLIT - 6 && f < 166 ? (
        <Draw>
          {[[300, 860, 120], [790, 1120, 127], [320, 1330, 135], [740, 800, 142]].map(([a, b, t], i) => <Shine key={i} x={a!} y={b!} k={bounce(f, t!, 9) * (1 - go(f, t! + 12, 7)) * 1.15} />)}
        </Draw>
      ) : null}
      <Words f={f} y={262} out={155} lines={[{ t: "Se desmonta", at: 96, color: INK, size: 200 }, { t: "y se limpia", at: 116, color: "#C93A18", size: 200 }]} />
      <Words f={f} y={262} accents={0.07} out={213} lines={[{ t: "Cuélgala", at: 167, color: INK, size: 200 }, { t: "donde quieras", at: 178, color: "#C93A18", size: 200 }]} />
      <Words f={f} y={262} out={286} lines={[{ t: "Ondas para", at: 228, color: WHITE, size: 205 }, { t: "agarrarla", at: 240, color: MINT, size: 205 }]} shadow="rgba(3,30,34,.45)" />
    </AbsoluteFill>
  );
};
