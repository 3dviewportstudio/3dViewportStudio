import type { ReactNode } from "react";
import { AbsoluteFill, Easing, Img } from "remotion";
import { mix } from "../../theme/color";
import { Backs, Burst, Draw, type FilmProps, Item, Label, OUT, Shade, Words, bounce, clamp, go, lerp, rnd, shot, sway, track, wobble } from "./kit";
import { CUTS, WIPE } from "./timing";

const AUB = "#3A1D4F", NIGHT = "#1B0D2B", CORAL = "#D93A20", SUN = "#FFC53D", LILAC = "#B79CF0", PINK = "#FFD3CF", CREAM = "#FFF4E0", WHITE = "#ffffff", GLOW = "#8DFFD0";

const polar = (x: number, y: number, r: number, deg: number): [number, number] => [x + r * Math.sin((deg * Math.PI) / 180), y - r * Math.cos((deg * Math.PI) / 180)];

/** Reloj: una aguja gigante da la vuelta y barre la pantalla con el fondo nuevo. */
const NOON = { x: 540, y: 775, s: 1150 };
const STRAP = { x: 540, y: 785, s: 848 };
const poseAt = (f: number) => track(f, { x: 540, y: 1090, s: 960 }, [
  { at: 84, len: 13, ...NOON },
  { at: 159, len: 13, ...STRAP },
  { at: 218, len: 13, x: 540, y: 1105, s: 1070 },
  { at: 287, len: 14, x: 540, y: 985, s: 900 },
]);
const sweep = (f: number, at: number) => go(f, at, WIPE + 5, Easing.inOut(Easing.quad)) * 360;
/** Porción de pantalla entre dos ángulos, con la punta en el centro del reloj. */
const slice = (f: number, from: number, to: number) => {
  const { x, y } = poseAt(f);
  const edge = Array.from({ length: 25 }, (_, i) => polar(x, y, 1700, lerp(from, to, i / 24)));
  return `polygon(${[[x, y], ...edge].map(([px, py]) => `${px!.toFixed(1)}px ${py!.toFixed(1)}px`).join(",")})`;
};
/** Lo contrario que HandWipe: lo que la aguja va tapando a su paso. */
const Swept: React.FC<{ f: number; at: number; children: ReactNode }> = ({ f, at, children }) => {
  const a = sweep(f, at);
  return a >= 360 ? null : <AbsoluteFill style={a > 0 ? { clipPath: slice(f, a, 360) } : undefined}>{children}</AbsoluteFill>;
};
export const HandWipe: React.FC<{ f: number; at: number; color: string; children: ReactNode }> = ({ f, at, color, children }) => {
  const a = sweep(f, at);
  if (a <= 0) return null;
  const done = a >= 360;
  const HUB = poseAt(f); // la aguja gira siempre sobre el centro del reloj
  const out = go(f, at + WIPE + 4, 5);
  return (
    <>
      <AbsoluteFill style={done ? undefined : { clipPath: slice(f, 0, a) }}>{children}</AbsoluteFill>
      {out < 1 ? (
        <Draw>
          <g transform={`translate(${HUB.x} ${HUB.y}) rotate(${a})`}>
            <rect x={-24 * (1 - out)} y={-1500 * (1 - out)} width={48 * (1 - out)} height={1640 * (1 - out)} rx={24 * (1 - out)} fill={color} />
            <circle r={62 * (1 - out)} fill={SUN} />
          </g>
        </Draw>
      ) : null}
    </>
  );
};

/** Sol dibujado: disco y rayos que giran. */
const SunShape: React.FC<{ x: number; y: number; r: number; turn: number; color: string; rays?: number; long?: number; o?: number }> = ({ x, y, r, turn, color, rays = 16, long = 0.5, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} fill={color} opacity={o}>
    <circle r={r} />
    {Array.from({ length: rays }, (_, i) => {
      const len = r * (long + (i % 2 ? 0 : long * 0.45));
      return <rect key={i} x={-r * 0.055} y={-r * 1.12 - len} width={r * 0.11} height={len} rx={r * 0.055} transform={`rotate(${(i / rays) * 360})`} />;
    })}
  </g>
);
const Hills: React.FC<{ back: string; front: string; y?: number }> = ({ back, front, y = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M0 1560Q220 1420 470 1530T1080 1450V2100H0Z" fill={back} />
    <path d="M0 1690Q300 1590 610 1680T1080 1640V2100H0Z" fill={front} />
  </g>
);

/** Gancho: amanece detrás del reloj y la luz entra en la esfera. */
const DawnBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${PINK}, #FFE3B8 1500px)` }}>
    <Draw>
      <SunShape x={540} y={lerp(1330, 1060, go(f, -12, 44, OUT))} r={330} turn={f * 0.9} color={SUN} long={0.62} />
      <Hills back={mix(LILAC, PINK, 0.35)} front={LILAC} />
    </Draw>
  </AbsoluteFill>
);
const Sparks: React.FC<FilmProps> = ({ f }) => (
  <Draw>
    {Array.from({ length: 26 }, (_, i) => {
      const t = ((f + 20) / 34 + i / 26) % 1;
      const angle = rnd(`sa${i}`, 0, 360) + t * 150;
      const [x, y] = polar(540, 1090, lerp(rnd(`sr${i}`, 470, 620), 120, t * t), angle);
      return <circle key={i} cx={x} cy={y} r={lerp(17, 5, t)} fill={i % 3 ? SUN : WHITE} stroke={CORAL} strokeWidth={i % 3 ? 4 : 0} opacity={Math.min(1, t * 6, (1 - t) * 6) * (1 - go(f, 76, 8))} />;
    })}
  </Draw>
);

/** Beneficio 1: mediodía. Las pilas caen, chocan con la caja y salen rebotadas. */
const CASE = 0.262 * NOON.s;
const BATTERIES = [
  { hit: 105, angle: -42, spin: -13 },
  { hit: 120, angle: 38, spin: 15 },
  { hit: 135, angle: -58, spin: -17 },
  { hit: 150, angle: 52, spin: 14 },
];
const NoonBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: SUN }}>
    <Draw>
      <g transform={`translate(${NOON.x} ${NOON.y}) rotate(${f * 0.7})`} fill="#FFD66E">
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M-105 -1700L105 -1700L0 0Z" transform={`rotate(${(i / 14) * 360})`} />)}
      </g>
      <circle cx={NOON.x} cy={NOON.y} r={430 * bounce(f, 86, 14) + BATTERIES.reduce((s, b) => s + Math.abs(wobble(f, b.hit, 0.6, 0.22)) * 40, 0)} fill={CREAM} />
    </Draw>
  </AbsoluteFill>
);
const Battery: React.FC = () => (
  <g>
    <rect x={-18} y={-92} width={36} height={22} rx={6} fill="#C9C1D2" />
    <rect x={-42} y={-74} width={84} height={156} rx={15} fill={AUB} />
    <rect x={-42} y={-74} width={84} height={46} rx={15} fill={CORAL} />
    <rect x={-42} y={-46} width={84} height={18} fill={CORAL} />
    <path d="M-13 8H13M0 -5V21M-13 54H13" stroke={CREAM} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Batteries: React.FC<FilmProps> = ({ f }) => (
  <Draw>
    {BATTERIES.map(({ hit, angle, spin }) => {
      const t = f - hit;
      if (t < -13 || t > 26) return null;
      const [hx, hy] = polar(NOON.x, NOON.y, CASE + 74, angle);
      const side = Math.sign(angle);
      const x = t < 0 ? hx - t * side * 13 : hx + t * side * 25;
      const y = t < 0 ? hy + t * 44 : hy - t * 27 + t * t * 2.6;
      return <g key={hit} transform={`translate(${x} ${y}) rotate(${side * 28 + t * spin * (t < 0 ? 0.35 : 1)}) scale(1.12)`}><Battery /></g>;
    })}
    {BATTERIES.map(({ hit, angle }) => {
      const [x, y] = polar(NOON.x, NOON.y, CASE + 20, angle);
      return <Burst key={hit} f={f} at={hit} x={x} y={y} r={130} color={CORAL} n={9} width={13} />;
    })}
  </Draw>
);

/** Beneficio 2: atardecer. En cada golpe la correa se suelta, cambia de color y se cierra. */
const CLICKS = [
  { at: 180, color: "#FFD873", x: 842, y: 540 },
  { at: 195, color: LILAC, x: 236, y: 640 },
  { at: 210, color: "#FFB9A8", x: 842, y: 700 },
];
const strapFrame = (f: number) => {
  let color = 0, open = 0;
  CLICKS.forEach(({ at }, i) => {
    if (f >= at - 4) color = i + 1;
    if (f > at - 10 && f < at) open = f < at - 4 ? (f - (at - 10)) / 5 : (at - f) / 4;
  });
  return color * 8 + Math.round(clamp(open) * 7);
};
const DuskBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#FF9B7A, #FFC79E 1300px)" }}>
    <Draw>
      {CLICKS.map(({ at, color }) => {
        const r = go(f, at - 5, 15, OUT) * 1450;
        return r > 0 ? <circle key={at} cx={STRAP.x} cy={STRAP.y} r={r} fill={color} /> : null;
      })}
      <SunShape x={945} y={lerp(1000, 1100, clamp((f - 160) / 70))} r={125} turn={f * 0.6} color="#FF7A4D" long={0.4} rays={14} />
      <path d="M0 1690Q300 1590 610 1680T1080 1640V2100H0Z" fill={AUB} />
    </Draw>
  </AbsoluteFill>
);

/** Beneficio 3: noche. Se apaga la luz y brillan las agujas. */
const NightBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${NIGHT}, #56307A 1650px)` }}>
    <Draw>
      {Array.from({ length: 60 }, (_, i) => {
        const tw = 0.55 + 0.45 * Math.sin(f * rnd(`tw${i}`, 0.12, 0.3) + i);
        return <circle key={i} cx={rnd(`ex${i}`, 10, 1070)} cy={rnd(`ey${i}`, 20, 1480)} r={rnd(`er${i}`, 2.5, 7) * bounce(f, 222 + (i % 12), 14)} fill={i % 5 ? CREAM : LILAC} opacity={tw} />;
      })}
      <circle cx={540} cy={1105} r={470 * go(f, 232, 18, OUT)} fill={GLOW} opacity={0.13} />
      <circle cx={540} cy={1105} r={390 * go(f, 235, 18, OUT)} fill={GLOW} opacity={0.14} />
      <g transform={`translate(${lerp(1200, 905, go(f, 222, 24, OUT))} 650)`}>
        <path d="M-20 -84A86 86 0 1 0 84 24A70 70 0 0 1 -20 -84Z" fill={CREAM} />
      </g>
      <Hills back="#3F2160" front="#2A143F" y={40} />
    </Draw>
  </AbsoluteFill>
);

const SWEEP = (i: 0 | 1 | 2) => CUTS[i + 1]! - WIPE / 2 - 2;
const SWEPT = WIPE + 5;

export const Agujalia: React.FC<FilmProps> = ({ f }) => {
  const pose = poseAt(f);
  const knock = BATTERIES.reduce((s, b) => s + wobble(f, b.hit, 0.9, 0.2) * Math.sign(b.angle), 0);
  const click = CLICKS.reduce((s, c) => s + wobble(f, c.at, 0.8, 0.24), 0);
  // Las fotos de la correa y de la vuelta tienen más aire alrededor.
  const watch = (src: string, air = 1, children?: ReactNode) => (
    <Item pose={{ ...pose, x: pose.x - knock * 16, s: pose.s * air * (1 + click * 0.035), r: (pose.r ?? 0) - knock * 2.2 }} src={src}>{children}</Item>
  );
  const glow = go(f, 230, 14) * (0.9 + 0.1 * Math.sin(f * 0.3));
  const dark = shot("reloj", "noche", clamp((f - 224) * 0.56, 0, 35));
  const day =
    f < 34 ? watch(shot("reloj", "giro", Math.min(39, 6 + f)), 4 / 3)
    : f < 86 ? watch(shot("reloj", "vaiven", sway(f - 34)))
    : watch(shot("reloj", "sol", clamp((f - 88) * 0.64, 0, 47)));
  return (
    <AbsoluteFill style={{ background: PINK, overflow: "hidden" }}>
      <Backs f={f} wipe={HandWipe} color={CORAL} scenes={[<DawnBack f={f} />, <NoonBack f={f} />, <DuskBack f={f} />, <NightBack f={f} />]} />
      {f < 88 || f > 222 ? <Shade x={pose.x} y={pose.y + pose.s * 0.465} w={pose.s * 0.6} color={NIGHT} o={0.45 * (f < 88 ? 1 - go(f, 81, 7) : go(f, 222, 8))} /> : null}
      {/* La aguja pasa por delante y va descubriendo el reloj de la escena siguiente. */}
      <Swept f={f} at={SWEEP(1)}>{day}</Swept>
      {f > SWEEP(0) && f < SWEEP(0) + SWEPT + 5 ? <HandWipe f={f} at={SWEEP(0)} color={CORAL}>{day}</HandWipe> : null}
      {f > SWEEP(1) && f < SWEEP(2) + SWEPT ? <HandWipe f={f} at={SWEEP(1)} color={CORAL}><Swept f={f} at={SWEEP(2)}>{watch(shot("reloj", "correa", strapFrame(f)), 1.5)}</Swept></HandWipe> : null}
      {f > SWEEP(2) ? (
        <HandWipe f={f} at={SWEEP(2)} color={CORAL}>
          {watch(dark, 1, glow > 0 ? <Img src={dark} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: "brightness(1.5) saturate(2) blur(16px)", mixBlendMode: "screen", opacity: glow, maskImage: "radial-gradient(circle at 51.5% 51%, #000 23%, transparent 31%)" }} /> : null)}
        </HandWipe>
      ) : null}
      {f < 86 ? <Sparks f={f} /> : null}
      {f > 90 && f < 178 ? <Batteries f={f} /> : null}
      {f > 178 && f < 224 ? (
        <>
          <Draw>{CLICKS.map(({ at }) => <Burst key={at} f={f} at={at} x={STRAP.x} y={STRAP.y} r={520} color={WHITE} n={14} width={15} />)}</Draw>
          {CLICKS.map(({ at, x, y }) => (f >= at - 1 && f < at + 13 ? <Label key={at} x={x} y={y} text="¡clic!" k={bounce(f, at - 1) * (1 - go(f, at + 9, 4))} bg={AUB} fg={WHITE} size={58} r={x > 540 ? 8 : -8} /> : null))}
        </>
      ) : null}
      <Words f={f} y={262} out={77} lines={[{ t: "El sol", at: -5, color: AUB, size: 230 }, { t: "le da cuerda", at: 6, color: CORAL, size: 230 }]} />
      <Words f={f} y={1300} out={155} lines={[{ t: "Adiós a", at: 95, color: AUB, size: 190 }, { t: "las pilas", at: 103, color: CORAL, size: 190 }]} />
      <Words f={f} y={1300} out={213} lines={[{ t: "Otra correa", at: 168, color: AUB, size: 170 }, { t: "en un clic", at: 178, color: AUB, size: 170 }]} />
      <Words f={f} y={262} out={288} lines={[{ t: "De noche", at: 229, color: WHITE, size: 220 }, { t: "brilla", at: 240, color: GLOW, size: 220 }]} />
    </AbsoluteFill>
  );
};
