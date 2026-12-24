import { AbsoluteFill, Easing } from "remotion";
import { displayFamily } from "../../theme/font";
import { Backs, Burst, Draw, EqWipe, type FilmProps, Item, Label, OUT, Shade, Words, bounce, clamp, go, rnd, shot, sway, track, wobble } from "./kit";

const PLUM = "#2E1140", VIOLET = "#6930C9", LILAC = "#E9DDFB", MID = "#C4A2F2", CORAL = "#FF6B57", SUN = "#FFC93C", CREAM = "#FFF3E4", WHITE = "#ffffff";
const CLACK = 45;
/** Fuerza del golpe de música: 1 en el golpe (cada 15 fotogramas) y baja hasta el siguiente. */
const beat = (f: number) => Math.exp(-(((f % 15) + 15) % 15) / 5.5);
const path = (points: Array<[number, number]>) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/* --- Gancho: el ruido de la calle en globos de cómic hasta que los auriculares hacen «clac». --- */
const NOISES: Array<{ t: string; x: number; y: number; s: number; r: number; bg: string; fg: string }> = [
  { t: "¡PI PI!", x: 225, y: 770, s: 1, r: -12, bg: CORAL, fg: WHITE },
  { t: "¡BRRRUM!", x: 850, y: 775, s: 1.0, r: 10, bg: VIOLET, fg: WHITE },
  { t: "BLA, BLA", x: 160, y: 1080, s: 0.9, r: 8, bg: WHITE, fg: PLUM },
  { t: "¡GUAU!", x: 925, y: 1110, s: 0.95, r: -9, bg: WHITE, fg: PLUM },
  { t: "¡RIIING!", x: 250, y: 1440, s: 1.05, r: -7, bg: VIOLET, fg: WHITE },
  { t: "¡TAC, TAC!", x: 800, y: 1470, s: 1.0, r: 12, bg: CORAL, fg: WHITE },
];
const spikes = (key: string, w: number, h: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const k = i % 2 ? 0.8 : 1.08 + rnd(`${key}${i}`, 0, 0.2);
    return `${(Math.cos(a) * w * k).toFixed(1)},${(Math.sin(a) * h * k).toFixed(1)}`;
  }).join(" ");
const Noise: React.FC<FilmProps> = ({ f }) => {
  const away = go(f, CLACK, 12, OUT);
  if (away >= 1) return null;
  return (
    <Draw>
      {NOISES.map((n, i) => {
        const inn = 0.72 + 0.28 * bounce(f, i * 3 - 14, 8, 260);
        const loud = 1 + 0.13 * beat(f + i * 5);
        const d = Math.hypot(n.x - 540, n.y - 1080);
        const push = away * 900;
        const k = n.s * inn * loud * (1 - away * 0.4);
        const step = Math.floor(f / 2);
        return (
          <g key={n.t} transform={`translate(${n.x + ((n.x - 540) / d) * push + rnd(`x${i}${step}`, -7, 7)} ${n.y + ((n.y - 1080) / d) * push + rnd(`y${i}${step}`, -7, 7)}) rotate(${n.r + rnd(`r${i}${step}`, -3, 3)}) scale(${k})`}>
            <polygon points={spikes(n.t, 196, 104)} fill={PLUM} transform="translate(9 12)" />
            <polygon points={spikes(n.t, 196, 104)} fill={n.bg} stroke={PLUM} strokeWidth={9} strokeLinejoin="round" />
            <text textAnchor="middle" y={23} fontFamily={displayFamily} fontWeight={900} fontSize={64} fill={n.fg}>{n.t}</text>
          </g>
        );
      })}
    </Draw>
  );
};
const Bars: React.FC<FilmProps & { from: number }> = ({ f, from }) => (
  <g>
    {Array.from({ length: 13 }, (_, i) => {
      const grow = bounce(f, from + Math.abs(i - 6) * 0.8, 10, 190);
      const wave = 0.5 + 0.5 * Math.sin(i * 1.9 + Math.floor(f / 15) * 2.3);
      const h = 2 * grow * (120 + 300 * wave * (0.35 + 0.65 * beat(f)) + 60 * Math.sin(f * 0.3 + i));
      return h > 0 ? <rect key={i} x={540 + (i - 6) * 84 - 28} y={1090 - h / 2} width={56} height={h} rx={28} fill={i % 3 === 1 ? CORAL : i % 3 ? MID : SUN} opacity={0.9} /> : null;
    })}
  </g>
);
const NOTE = "M0 0V-92L58 -108V-18";
const Notes: React.FC<FilmProps> = ({ f }) => (
  <g>
    {[[150, 0], [900, 6], [300, 14], [800, 21], [120, 27]].map(([x = 0, d = 0], i) => {
      const t = clamp((f - CLACK - 4 - d) / 34);
      if (t <= 0 || t >= 1) return null;
      return (
        <g key={i} transform={`translate(${x + Math.sin(f * 0.18 + i) * 26} ${1500 - t * 850}) rotate(${Math.sin(f * 0.2 + i) * 14}) scale(${1.15 * Math.sin(Math.min(t * 3, 1) * Math.PI * 0.5) * (t > 0.8 ? (1 - t) / 0.2 : 1)})`}>
          <path d={NOTE} fill="none" stroke={i % 2 ? CORAL : VIOLET} strokeWidth={14} strokeLinejoin="round" /><ellipse cx={-17} cy={2} rx={25} ry={18} fill={i % 2 ? CORAL : VIOLET} /><ellipse cx={41} cy={-16} rx={25} ry={18} fill={i % 2 ? CORAL : VIOLET} />
        </g>
      );
    })}
  </g>
);
const HookBack: React.FC<FilmProps> = ({ f }) => {
  const r = go(f, CLACK, 13, OUT) * 1450;
  return (
    <AbsoluteFill style={{ background: SUN }}>
      <Draw>
        {Array.from({ length: 18 }, (_, i) => <path key={i} d="M540 1080L430 -900H650Z" fill={WHITE} opacity={0.28} transform={`rotate(${i * 20 + Math.floor(f / 3) * 5} 540 1080)`} />)}
        {r > 0 ? <><circle cx={540} cy={1080} r={r + 60} fill={VIOLET} /><circle cx={540} cy={1080} r={r} fill={LILAC} /></> : null}
        {f >= CLACK ? <Bars f={f} from={CLACK + 3} /> : null}
      </Draw>
    </AbsoluteFill>
  );
};

/* --- Cancelación: la onda del ruido y su contraria se juntan y queda una línea lisa. --- */
const MEET = 126;
const wave = (x: number, f: number) => Math.sin(x * 0.019 - f * 0.42) * (0.62 + 0.38 * Math.sin(x * 0.047 + f * 0.2)) + 0.22 * Math.sin(x * 0.083 - f * 0.9);
const CancelBack: React.FC<FilmProps> = ({ f }) => {
  const join = go(f, MEET - 8, 8, Easing.in(Easing.cubic));
  const amp = 270 * (1 - join);
  const anti = go(f, 104, 12, OUT);
  const curve = (sign: number, to: number) => path(Array.from({ length: Math.max(2, Math.round(to / 9)) }, (_, i) => [i * 9, 1080 + sign * amp * wave(i * 9, f)]));
  return (
    <AbsoluteFill style={{ background: VIOLET }}>
      <Draw>
        {[0, 1, 2].map((i) => <circle key={i} cx={540} cy={1080} r={330 + i * 130 + beat(f) * 16} fill={WHITE} opacity={0.09} />)}
        {f < MEET ? (
          <>
            <path d={curve(1, 1090)} fill="none" stroke={SUN} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
            {anti > 0 ? <path d={curve(-1, 1090 * anti)} fill="none" stroke={CORAL} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" /> : null}
          </>
        ) : (
          <path d={path(Array.from({ length: 122 }, (_, i) => [i * 9, 1080 + wobble(f, MEET, 1.3, 0.24) * 46 * Math.sin((i / 121) * Math.PI)]))} fill="none" stroke={WHITE} strokeWidth={18} strokeLinecap="round" />
        )}
      </Draw>
    </AbsoluteFill>
  );
};

/* --- Batería: los auriculares son el botón de una barra de música que dura de lunes a viernes. --- */
const DAYS = ["LUN", "MAR", "MIÉ", "JUE", "VIE"];
const PLAY = { from: 170, len: 38 };
const played = (f: number) => go(f, PLAY.from, PLAY.len, Easing.inOut(Easing.quad));
const X0 = 170, X1 = 840;
const WeekBack: React.FC<FilmProps> = ({ f }) => {
  const t = played(f);
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Draw>
        {/* Días y noches que pasan por detrás */}
        {Array.from({ length: 12 }, (_, i) => {
          const x = i * 432 - t * 2160 - 200;
          if (x > 1100 || x < -440) return null;
          return i % 2 ? (
            <g key={i}><rect x={x} width={433} height={1920} fill={MID} opacity={0.5} /><path d="M40 -62A72 72 0 1 0 62 40A58 58 0 0 1 40 -62Z" transform={`translate(${x + 216} 740)`} fill={WHITE} /></g>
          ) : (
            <g key={i} transform={`translate(${x + 216} 740)`}><circle r={52} fill={SUN} />{Array.from({ length: 8 }, (_, k) => <rect key={k} x={-6} y={-94} width={12} height={28} rx={6} fill={SUN} transform={`rotate(${k * 45 + f * 3})`} />)}</g>
          );
        })}
        <rect x={0} y={1330} width={1080} height={600} fill={PLUM} />
        <rect x={X0 - 14} y={1386} width={X1 - X0 + 28} height={36} rx={18} fill={WHITE} opacity={0.25} />
        <rect x={X0 - 14} y={1386} width={(X1 - X0) * t + 28} height={36} rx={18} fill={CORAL} />
        <circle cx={X0 + (X1 - X0) * t} cy={1404} r={34 + beat(f) * 7} fill={WHITE} />
        {DAYS.map((d, i) => {
          const at = (i + 1) / 5;
          const on = t >= at - 0.02;
          return <text key={d} x={X0 + (X1 - X0) * (at - 0.1)} y={1510} textAnchor="middle" fontFamily={displayFamily} fontWeight={900} fontSize={54} fill={on ? SUN : WHITE} opacity={on ? 1 : 0.45}>{d}</text>;
        })}
      </Draw>
    </AbsoluteFill>
  );
};

/* --- Plegado: se cierran, caen en el bolso y vuelven a salir. --- */
const FOLD = 236, DROP = 260, LAND = 270, OUTAT = 277;
const BagBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: SUN }}>
    <Draw>
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={540} cy={1000} r={980 - i * 190 + beat(f) * 14} fill={i % 2 ? SUN : WHITE} opacity={i % 2 ? 1 : 0.32} />)}
    </Draw>
  </AbsoluteFill>
);
const bagShift = (f: number) => (1 - bounce(f, 249, 15, 230)) * 1000 + go(f, OUTAT + 6, 11, Easing.in(Easing.cubic)) * 1000;
const Bag: React.FC<FilmProps & { front: boolean }> = ({ f, front }) => {
  const y = bagShift(f);
  if (y > 990) return null;
  const hit = wobble(f, LAND, 0.8, 0.16);
  const tilt = `translate(540 ${1240 + y}) scale(${1 + hit * 0.05} ${1 - hit * 0.06})`;
  return (
    <g transform={tilt}>
      {front ? (
        <>
          <path d="M-372 0Q0 74 372 0L428 470Q430 560 340 560H-340Q-430 560 -428 470Z" fill={VIOLET} />
          <path d="M-372 0Q0 74 372 0L379 60Q0 134 -379 60Z" fill="#5422A8" />
          <path d="M-366 82Q0 156 366 82" fill="none" stroke={MID} strokeWidth={6} strokeDasharray="22 16" strokeLinecap="round" />
          <path d="M-215 34C-215 330 215 330 215 34" fill="none" stroke={CORAL} strokeWidth={36} strokeLinecap="round" />
          <circle cx={-215} cy={46} r={27} fill="#E8B07A" /><circle cx={215} cy={46} r={27} fill="#E8B07A" />
        </>
      ) : (
        <>
          <path d="M-205 -10C-205 -330 205 -330 205 -10" fill="none" stroke="#C94B3B" strokeWidth={34} />
          <path d="M-372 0Q0 -74 372 0Q0 78 -372 0Z" fill="#3C1580" />
        </>
      )}
    </g>
  );
};

export const Sondrilo: React.FC<FilmProps> = ({ f }) => {
  const t = played(f);
  const pose = track(f, { x: 540, y: 1100, s: 640 }, [
    { at: 34, len: 6, x: 540, y: 1010, s: 600 },
    { at: 40, len: 6, x: 540, y: 1100, s: 850 },
    { at: 84, len: 12, x: 540, y: 1090, s: 800 },
    { at: 159, len: 12, x: 255, y: 1085, s: 560 },
    { at: 219, len: 12, x: 540, y: 985, s: 800 },
    { at: DROP, len: LAND - DROP, x: 540, y: 1330, s: 760 },
    { at: OUTAT, len: 14, x: 540, y: 985, s: 900 },
  ]);
  if (f < 40) pose.r += rnd(`v${Math.floor(f / 2)}`, -2.5, 2.5);
  if (f >= CLACK && f < 86) pose.r += Math.sin(((f - CLACK) / 30) * Math.PI * 2) * 6;
  if (f >= 159 && f < 226) pose.x += t * 500 * (1 - go(f, 219, 12));
  if (f >= CLACK) {
    const alive = f < 219 ? 1 : 0;
    pose.y -= alive * (1 - beat(f)) * 14 - wobble(f, CLACK, 1, 0.2) * 26;
  }
  pose.r += wobble(f, MEET, 1, 0.2) * 4 + (t > 0 && t < 1 ? Math.sin(t * Math.PI) * 7 : 0) + wobble(f, 255, 1.1, 0.22) * 5;
  const folding = f >= 225;
  const k = f < OUTAT ? clamp((f - FOLD) / 19) : 1 - clamp((f - OUTAT) / 11);
  const src = folding ? shot("auriculares", "pliega", k * 25) : shot("auriculares", "vaiven", f < CLACK ? 22 : sway(f - CLACK + 6 * go(f, 159, 12)));
  return (
    <AbsoluteFill>
      <Backs f={f} wipe={EqWipe} color={CORAL} scenes={[<HookBack f={f} />, <CancelBack f={f} />, <WeekBack f={f} />, <BagBack f={f} />]} />
      <Noise f={f} />
      <Draw>{f >= CLACK && f < 92 ? <Notes f={f} /> : null}{f >= 249 ? <Bag f={f} front={false} /> : null}</Draw>
      {f >= 172 && f < 218 ? <Shade x={pose.x} y={1338} w={430} color={PLUM} o={0.3} /> : null}
      <Draw>
        <Burst f={f} at={CLACK} x={540} y={1080} r={560} color={CORAL} n={14} width={20} />
        <Burst f={f} at={MEET} x={540} y={1080} r={600} color={SUN} n={16} width={14} />
        <Burst f={f} at={255} x={540} y={930} r={430} color={CORAL} n={12} width={14} />
      </Draw>
      <Item pose={pose} src={src} />
      <Draw>
        {f >= 249 ? <Bag f={f} front /> : null}
        <Burst f={f} at={LAND} x={540} y={1210} r={520} color={WHITE} n={12} width={14} />
      </Draw>
      {f >= 94 && f < MEET + 2 ? <Label x={270} y={1520} text="Ruido" k={bounce(f, 95) * (1 - go(f, MEET - 6, 7))} bg={SUN} fg={PLUM} size={50} r={-4} /> : null}
      {f >= 104 && f < MEET + 2 ? <Label x={690} y={1520} text="Antirruido" k={bounce(f, 105) * (1 - go(f, MEET - 6, 7))} bg={CORAL} fg={PLUM} size={50} r={4} /> : null}
      {f >= MEET && f < 172 ? <Label x={540} y={1520} text="Silencio" k={bounce(f, MEET) * (1 - go(f, 157, 7))} bg={WHITE} fg={VIOLET} size={64} /> : null}
      <Words f={f} y={262} accents={0.07} out={CLACK - 6} lines={[{ t: "Apaga", at: -30, color: PLUM, size: 200 }, { t: "el ruido", at: -26, color: PLUM, size: 200 }]} />
      <Words f={f} y={262} accents={0.07} out={82} lines={[{ t: "Sube", at: CLACK + 3, color: PLUM, size: 200 }, { t: "la música", at: CLACK + 7, color: VIOLET, size: 200 }]} />
      <Words f={f} y={262} accents={0.07} out={156} lines={[{ t: "Cancelan", at: 96, color: WHITE, size: 200 }, { t: "el ruido", at: 101, color: SUN, size: 200 }]} />
      <Words f={f} y={262} accents={0.07} out={216} lines={[{ t: `${Math.round(t * 40)} horas`, at: 168, color: PLUM, size: 190 }, { t: "de batería", at: 172, color: VIOLET, size: 170 }]} />
      <Words f={f} y={262} accents={0.07} out={288} lines={[{ t: "Se pliegan", at: 231, color: PLUM, size: 180 }, { t: "y al bolso", at: 252, color: VIOLET, size: 180 }]} />
    </AbsoluteFill>
  );
};
