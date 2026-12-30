import type { ReactNode } from "react";
import { AbsoluteFill, Easing, Img } from "remotion";
import { mix } from "../../theme/color";
import { Backs, BounceWipe, Draw, type FilmProps, type Pose, Shade, Words, bounce, clamp, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const CREAM = "#FFF0D6", TEAL = "#073B3A", LAGOON = "#0F6A63", TOMATO = "#D93A17", ORANGE = "#FF5B2E", MINT = "#BFE8DC", SUN = "#FFC45C", WHITE = "#ffffff";

/** Botes: cada golpe dura unos fotogramas en el suelo (la espuma se aplasta) y el resto es una parábola. */
const HOLD = 4;
const hop = (f: number, hits: readonly number[], height: number) => {
  const near = hits.find((h) => Math.abs(f - h) < HOLD);
  if (near !== undefined) return { up: 0, press: Math.cos(((f - near) / HOLD) * (Math.PI / 2)) ** 2, speed: 0 };
  const next = hits.find((h) => h > f);
  const prev = [...hits].reverse().find((h) => h < f);
  if (next === undefined) return { up: 0, press: 0, speed: 0 };
  const from = prev === undefined ? next - 30 + HOLD : prev + HOLD;
  const u = clamp((f - from) / (next - HOLD - from));
  return { up: 4 * height * u * (1 - u), press: 0, speed: Math.abs(1 - 2 * u) };
};

/** La zapatilla, con la espuma que se comprime de verdad: solo encoge la franja de la suela y el resto baja con ella. */
const TOP = 0.6, BASE = 0.8;
const Shoe: React.FC<{ pose: Required<Pose>; src: string; press?: number; stretch?: number; children?: ReactNode }> = ({ pose: { x, y, s, r }, src, press = 0, stretch = 0, children }) => {
  const drop = press * (BASE - TOP) * s;
  const img = { position: "absolute", left: 0, width: s, height: s } as const;
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, transform: `rotate(${r}deg) scale(${1 - stretch * 0.5 + press * 0.12}, ${1 + stretch})`, transformOrigin: `50% ${BASE * 100}%` }}>
      {press < 0.002 ? <Img src={src} style={{ ...img, top: 0 }} /> : (
        <>
          <div style={{ position: "absolute", left: 0, top: TOP * s - 1, width: s, height: (1 - TOP) * s, overflow: "hidden", transformOrigin: `50% ${(BASE - TOP) * s}px`, transform: `scaleY(${1 - press})` }}><Img src={src} style={{ ...img, top: 1 - TOP * s }} /></div>
          <div style={{ position: "absolute", left: 0, top: drop, width: s, height: TOP * s, overflow: "hidden" }}><Img src={src} style={{ ...img, top: 0 }} /></div>
        </>
      )}
      {children}
    </div>
  );
};

/** Gancho: cama elástica. El suelo cede con cada golpe y las pelotas salen disparadas. */
const HOOK = [15, 45, 75] as const;
const FLOOR = 1470;
const sag = (f: number) => hop(f, HOOK, 1).press * 95 + HOOK.reduce((sum, h) => sum - wobble(f, h + HOLD, 0.8, 0.17) * 46, 0);
const sheet = (f: number, x: number) => FLOOR + sag(f) * Math.exp(-(((x - 540) / 330) ** 2));
const BALLS = [
  { x: 96, r: 48, h: 520, c: ORANGE }, { x: 236, r: 34, h: 760, c: LAGOON }, { x: 372, r: 26, h: 900, c: SUN },
  { x: 700, r: 28, h: 880, c: ORANGE }, { x: 838, r: 42, h: 690, c: SUN }, { x: 972, r: 32, h: 480, c: LAGOON },
];
const HookBack: React.FC<FilmProps> = ({ f }) => {
  const pulse = HOOK.reduce((sum, h) => sum + wobble(f, h, 0.5, 0.16), 0);
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Draw>
        <circle cx={540} cy={1040} r={440 + pulse * 40} fill={SUN} opacity={0.55} />
        <circle cx={540} cy={1040} r={330 + pulse * 62} fill={mix(CREAM, SUN, 0.25)} />
        {BALLS.map((b, i) => {
          const hit = [...HOOK].reverse().find((h) => f >= h + 1) ?? -15;
          const u = clamp((f - hit - 1) / 27);
          const y = sheet(f, b.x) - b.r - 4 * b.h * u * (1 - u);
          const flat = u > 0.96 || u < 0.04 ? 0.16 : -0.1 * Math.abs(1 - 2 * u);
          return (
            <g key={i} transform={`translate(${b.x} ${y}) rotate(${f * (i % 2 ? 9 : -9)}) scale(${1 + flat} ${1 - flat})`}>
              <circle r={b.r} fill={b.c} />
              <path d={`M${-b.r * 0.92} ${b.r * 0.38}Q0 ${-b.r * 0.35} ${b.r * 0.92} ${b.r * 0.38}`} fill="none" stroke={CREAM} strokeWidth={b.r * 0.16} />
            </g>
          );
        })}
        <path d={`M0 1920V${sheet(f, 0)}${Array.from({ length: 37 }, (_, i) => `L${i * 30} ${sheet(f, i * 30).toFixed(1)}`).join("")}V1920Z`} fill={LAGOON} />
        {[0, 1, 2].map((k) => (
          <polyline key={k} points={Array.from({ length: 37 }, (_, i) => `${i * 30},${(sheet(f, i * 30) * (1 - k * 0.2) + FLOOR * k * 0.2 + 26 + k * 62).toFixed(1)}`).join(" ")} fill="none" stroke={k ? mix(LAGOON, MINT, 0.3) : CREAM} strokeWidth={k ? 8 : 14} />
        ))}
      </Draw>
    </AbsoluteFill>
  );
};

/** Beneficio 1: el fondo son los hoyuelos de la espuma; cada pisada los hunde en una onda. */
const STEPS = [105, 135] as const;
const FoamBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: TEAL }}>
    <Draw>
      {Array.from({ length: 17 * 10 }, (_, i) => {
        const row = Math.floor(i / 10), x = (i % 10) * 126 + (row % 2 ? 63 : 0) - 30, y = row * 116 + 20;
        const d = Math.hypot(x - 540, y - 1000);
        const wave = STEPS.reduce((sum, h) => { const t = (f - h) * 46 - d; return sum + (f >= h ? Math.exp(-((t / 130) ** 2)) : 0); }, 0);
        const quiet = y > 1130 && y < 1680 ? 0.22 : 0.85; // detrás del texto, la onda casi no cambia de color
        return <circle key={i} cx={x} cy={y + wave * 16} r={39 + wave * 17} fill={mix(LAGOON, SUN, clamp(wave) * quiet)} opacity={0.55 + clamp(wave) * 0.45} />;
      })}
    </Draw>
  </AbsoluteFill>
);

/** Beneficio 2: el aire sale por los agujeros de la punta. Las ondas del fondo se apagan antes de que salga. */
const AirBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: MINT }}>
    <Draw>
      <circle cx={600} cy={640} r={560 * bounce(f, 164, 15)} fill={mix(MINT, WHITE, 0.5)} />
      {Array.from({ length: 9 }, (_, i) => {
        const y = rnd(`vy${i}`, 230, 1130), x = ((f * rnd(`vv${i}`, 16, 30) + rnd(`vx${i}`, 0, 1700)) % 1700) - 400;
        return <path key={i} d={`M${x} ${y}q70 -34 140 0t140 0t120 -8`} fill="none" stroke={WHITE} strokeWidth={12} strokeLinecap="round" opacity={1 - go(f, 168, 8)} />;
      })}
    </Draw>
  </AbsoluteFill>
);
/** Cinco hilos de aire que nacen en el borde de la punta y se abren en abanico: nunca pisan la zapatilla ni se cruzan. */
const JETS: [number, number, number][] = [[508, 296, -54], [549, 333, -48], [588, 361, -42], [621, 398, -36], [647, 438, -30]]; // borde medido en punta-019 (900 px) y ángulo
const Puffs: React.FC<FilmProps & { s: number }> = ({ f, s }) => {
  const k = go(f, 176, 6) * (1 - go(f, 205, 7));
  if (k <= 0) return null;
  return (
    <svg viewBox="0 0 900 900" style={{ position: "absolute", left: 0, top: 0, width: s, height: s, overflow: "visible", opacity: k }}>
      {JETS.map(([x, y, angle], i) => {
        const t = ((f - 176 + i * 7) % 20) / 20;
        const from = 14 + t * 38;
        const points = Array.from({ length: 13 }, (_, p) => { const u = from + p * 4; return `${u},${(Math.sin(u * 0.11) * 5).toFixed(2)}`; });
        return <polyline key={i} points={points.join(" ")} transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" stroke={i % 2 ? TOMATO : LAGOON} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={Math.sin(t * Math.PI)} />;
      })}
    </svg>
  );
};

/** Beneficio 3: los tacos dejan huella a cada golpe. */
const STAMPS = [{ at: 232, x: 215, y: 1690, r: -14 }, { at: 240, x: 860, y: 1500, r: 12 }, { at: 248, x: 150, y: 1210, r: -10 }, { at: 255, x: 925, y: 1120, r: 14 }, { at: 263, x: 115, y: 830, r: -12 }, { at: 270, x: 965, y: 790, r: 12 }];
const GripBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: ORANGE }}>
    <Draw>
      <circle cx={540} cy={1140} r={500 * bounce(f, 224, 14)} fill={mix(ORANGE, SUN, 0.55)} />
      {STAMPS.map(({ at, x, y, r }, i) => f < at ? null : (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${lerp(1.7, 1, go(f, at, 5, Easing.out(Easing.quad))) * (i % 2 ? -1 : 1)} ${lerp(1.7, 1, go(f, at, 5, Easing.out(Easing.quad)))})`} fill={mix(ORANGE, TOMATO, 0.75)} opacity={go(f, at, 3)}>
          {Array.from({ length: 11 }, (_, row) => Array.from({ length: 5 }, (_, col) => {
            const v = row / 10, half = lerp(82, 58, v) - Math.exp(-(((v - 0.58) / 0.16) ** 2)) * 18;
            const u = (col - 2) / 2;
            return Math.abs(u) * (row === 0 || row === 10 ? 1.6 : 1) > 1 ? null : <circle key={`${row}-${col}`} cx={u * half - Math.sin(v * 3) * 12} cy={(v - 0.5) * 300} r={12} />;
          }))}
        </g>
      ))}
    </Draw>
  </AbsoluteFill>
);

const TURN = 233;
export const Rebotunga: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 540, y: FLOOR - 0.3 * 880, s: 880 }, [
    { at: 82, len: 14, x: 505, y: 730, s: 1180 },
    { at: 159, len: 15, x: 560, y: 660, s: 1420 },
    { at: 215, len: 13, x: 540, y: 1130, s: 1010 },
    { at: 287, len: 14, x: 540, y: 985, s: 900 },
  ]);
  const jump = f < 86 ? hop(f, HOOK, 330) : f < 160 ? hop(f, STEPS, 95) : { up: 0, press: 0, speed: 0 };
  const calm = f < 86 ? 1 : f < 92 ? 0 : f < 98 ? go(f, 92, 6) : 1;
  const thump = STAMPS.reduce((sum, { at }) => sum + wobble(f, at, 1, 0.3), 0);
  const src =
    f < HOOK[0] + 2 ? shot("zapatilla", "vaiven", 22)
    : f < HOOK[1] ? shot("zapatilla", "giro", clamp((f - HOOK[0] - 2) * 1.5, 0, 39))
    : f < 160 ? shot("zapatilla", "vaiven", clamp(sway(f - HOOK[1]), 10, 34))
    : f < 224 ? shot("zapatilla", "punta", f < 212 ? clamp((f - 161) * 1.35, 0, 19) : clamp(19 - (f - 212) * 1.8, 0, 19))
    : shot("zapatilla", "suela", f < 284 ? clamp((f - TURN + 8) * 1.7, 0, 25) : clamp(25 - (f - 284) * 1.9, 0, 25));
  const jolt = HOOK.reduce((sum, h) => sum + wobble(f, h, 0.75, 0.2), 0);
  return (
    <AbsoluteFill style={{ background: CREAM, overflow: "hidden" }}>
      <Backs f={f} wipe={BounceWipe} color={ORANGE} scenes={[<HookBack f={f} />, <FoamBack f={f} />, <AirBack f={f} />, <GripBack f={f} />]} />
      {f < 86 ? <Shade x={540} y={sheet(f, 540) + 8} w={640 - jump.up * 0.7} color={TEAL} o={0.6 - jump.up * 0.001} /> : null}
      {f > 98 && f < 158 ? <Shade x={pose.x + 30} y={pose.y + 0.3 * pose.s} w={1080 - jump.up * 1.6} color="#000000" o={(0.55 - jump.up * 0.0015) * (1 - go(f, 151, 6))} /> : null}
      <Shoe
        pose={{ ...pose, y: pose.y - jump.up * calm + (f < 86 ? sag(f) * clamp(jump.press * 4) : 0) + thump * 10, s: pose.s * (1 + thump * 0.02) }}
        src={src}
        press={jump.press * (f < 86 ? 0.36 : 0.44)}
        stretch={jump.speed * 0.07 * calm}
      >
        {f > 175 && f < 217 ? <Puffs f={f} s={pose.s} /> : null}
      </Shoe>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${Math.abs(jolt) * 22}px)` }}>
        <Words f={f} y={272} out={33} lines={[{ t: "¿Andar?", at: -9, color: TEAL, size: 230 }]} />
        <Words f={f} y={268} out={81} accents={0.07} lines={[{ t: "¡Mejor", at: 36, color: TEAL, size: 185 }, { t: "rebotar!", at: 43, color: TOMATO, size: 235 }]} />
      </div>
      <Words f={f} y={1232} out={155} lines={[{ t: "Espuma", at: 98, color: WHITE, size: 185 }, { t: "blandita", at: 107, color: SUN, size: 200 }]} />
      <Words f={f} y={1232} out={211} lines={[{ t: "La punta", at: 166, color: TEAL, size: 185 }, { t: "respira", at: 176, color: TOMATO, size: 215 }]} />
      <Words f={f} y={262} out={288} lines={[{ t: "Se agarra", at: 230, color: WHITE, size: 215 }, { t: "al suelo", at: 243, color: TEAL, size: 215 }]} />
    </AbsoluteFill>
  );
};
