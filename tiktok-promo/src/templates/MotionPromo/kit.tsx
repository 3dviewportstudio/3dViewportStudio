import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { alpha } from "../../theme/color";
import { fitText } from "../../theme/fitText";
import { displayFamily, fontFamily } from "../../theme/font";
import { pop, tween } from "../../theme/motion";
import { CUTS, VIDEO, WIPE } from "./timing";

/** Todo recibe el fotograma en `f` (no lo lee de Remotion): así el cierre puede repetir escenas dentro de un móvil. */
export type FilmProps = { f: number };

export const FAST = Easing.bezier(0.7, 0, 0.15, 1);
export const OUT = Easing.bezier(0.12, 0.8, 0.2, 1);
export const go = (f: number, at: number, length: number, easing = FAST) => tween(f, at, length, easing);
export const bounce = (f: number, at: number, damping = 11, stiffness = 170) => pop(f, VIDEO.fps, at, { damping, stiffness, mass: 0.7 });
/** Oscilación que se apaga: un golpe o un tirón. */
export const wobble = (f: number, at: number, speed = 0.9, decay = 0.14) => (f < at ? 0 : Math.sin((f - at) * speed) * Math.exp(-(f - at) * decay));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const rnd = (key: string, min: number, max: number) => min + random(key) * (max - min);

export type Pose = { x: number; y: number; s: number; r?: number };
/** Recorrido de cámara: cada paso dice en qué fotograma empieza a moverse, cuánto tarda y dónde acaba. */
export const track = (f: number, start: Pose, steps: Array<{ at: number; len: number } & Pose>): Required<Pose> => {
  let p = { r: 0, ...start };
  for (const { at, len, ...to } of steps) {
    const t = go(f, at, len);
    p = { x: lerp(p.x, to.x, t), y: lerp(p.y, to.y, t), s: lerp(p.s, to.s, t), r: lerp(p.r, to.r ?? 0, t) };
  }
  return p;
};

const frameName = (i: number) => String(Math.round(i)).padStart(3, "0");
export const shot = (product: string, seq: string, i: number) => staticFile(`motion/${product}/${seq}-${frameName(i)}.webp`);
/** Vaivén continuo: 46 imágenes de ida; la vuelta son las mismas al revés. Arranca suave desde el ángulo de la foto. */
export const sway = (t: number) => {
  const p = (22.5 + (t < 12 ? (Math.max(t, 0) * Math.max(t, 0)) / 24 : t - 6)) % 90;
  return clamp(Math.round(p <= 45 ? p : 90 - p), 0, 45);
};

/** Caja cuadrada del producto. Los dibujos de `over` van en unidades de la foto (0-1000) y se mueven con ella. */
export const Item: React.FC<{ pose: Pose; src?: string; style?: CSSProperties; under?: ReactNode; over?: ReactNode; imgStyle?: CSSProperties; children?: ReactNode }> = ({ pose, src, style, under, over, imgStyle, children }) => (
  <div style={{ position: "absolute", left: pose.x - pose.s / 2, top: pose.y - pose.s / 2, width: pose.s, height: pose.s, transform: `rotate(${pose.r ?? 0}deg)`, ...style }}>
    {under ? <Board>{under}</Board> : null}
    {src ? <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...imgStyle }} /> : null}
    {children}
    {over ? <Board>{over}</Board> : null}
  </div>
);
const Board: React.FC<{ children: ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1000 1000" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>{children}</svg>
);
/** Lienzo de dibujo a pantalla completa. */
export const Draw: React.FC<{ children: ReactNode; style?: CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);
export const Shade: React.FC<{ x: number; y: number; w: number; color?: string; o?: number }> = ({ x, y, w, color = "#000000", o = 0.35 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.07, width: w, height: w * 0.14, borderRadius: "50%", background: `radial-gradient(closest-side, ${alpha(color, o)}, ${alpha(color, 0)})` }} />
);

export type Line = { t: string; at: number; color: string; size?: number };
/** Titular cinético: las letras suben de una en una desde detrás de una línea y se van hacia arriba en `out`. `accents` (en em) deja sitio a las tildes. */
export const Words: React.FC<{ f: number; lines: Line[]; y: number; x?: number; w?: number; align?: "left" | "center" | "right"; out?: number; shadow?: string; accents?: number }> = ({ f, lines, y, x = 120, w = 840, align = "center", out = 1e6, shadow, accents = 0 }) => {
  if (f < Math.min(...lines.map((l) => l.at)) || f > out + 12) return null;
  return (
    <div style={{ position: "absolute", left: x - 60, top: y, width: w + 120, padding: "0 60px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : align === "left" ? "flex-start" : "flex-end" }}>
      {lines.map((line, i) => {
        const text = line.t.toLocaleUpperCase("es");
        const { fontSize } = fitText({ text, maxWidth: w, maxHeight: 9999, maxFontSize: line.size ?? 260, maxLines: 1, weight: 900, family: displayFamily, lineHeight: 1, letterSpacing: 0 });
        const letters = [...text];
        return (
          <div key={i} style={{ overflow: "hidden", whiteSpace: "pre", fontFamily: displayFamily, fontWeight: 900, fontSize, lineHeight: 1, height: "0.97em", marginBottom: "-0.13em", padding: `${accents}em 0.05em 0`, ...(accents ? { boxSizing: "content-box", marginTop: i ? 0 : `${-accents}em` } : {}), color: line.color, filter: shadow ? `drop-shadow(0 6px 18px ${shadow})` : undefined }}>
            {letters.map((c, k) => {
              const inn = pop(f, VIDEO.fps, line.at + k * 0.7, { damping: 14, stiffness: 210, mass: 0.6 });
              const leave = go(f, out + k * 0.25 + i, 8, Easing.in(Easing.cubic));
              return (
                <span key={k} style={{ display: "inline-block", transform: `translateY(${(1 - inn) * 105 - leave * (110 + accents * 100)}%) rotate(${(1 - inn) * 14}deg)`, transformOrigin: "0 100%" }}>{c}</span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const Label: React.FC<{ x: number; y: number; text: string; k: number; bg: string; fg: string; size?: number; r?: number }> = ({ x, y, text, k, bg, fg, size = 40, r = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, background: bg, color: fg, fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1, padding: `${size * 0.42}px ${size * 0.65}px`, borderRadius: size, whiteSpace: "nowrap" }}>{text}</div>
);

/** Rayitas de golpe que salen de un punto. */
export const Burst: React.FC<{ f: number; at: number; x: number; y: number; r: number; color: string; n?: number; width?: number; len?: number; minY?: number; maxY?: number }> = ({ f, at, x, y, r, color, n = 10, width = 10, len = 14, minY = -Infinity, maxY = Infinity }) => {
  if (f < at || f > at + len) return null;
  const a = go(f, at, len, OUT);
  const b = go(f, at + 2, len - 2, OUT);
  return (
    <g stroke={color} strokeWidth={width * (1 - b * 0.7)} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const t = (i / n) * Math.PI * 2 + 0.2;
        const tip = y + Math.sin(t) * r * 1.07;
        if (tip < minY || tip > maxY) return null;
        const [r1, r2] = [r * (0.45 + 0.55 * b), r * (0.45 + 0.62 * a)];
        return <line key={i} x1={x + Math.cos(t) * r1} y1={y + Math.sin(t) * r1} x2={x + Math.cos(t) * r2} y2={y + Math.sin(t) * r2} />;
      })}
    </g>
  );
};

export type WipeProps = { f: number; at: number; color: string; children: ReactNode };
const poly = (points: Array<[number, number]>) => `polygon(${points.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",")})`;

/** Lámpara: el fondo nuevo entra como un círculo de luz que crece. */
export const LightWipe: React.FC<WipeProps & { x?: number; y?: number }> = ({ f, at, color, x = 540, y = 960, children }) => {
  const r = go(f, at, WIPE + 4, Easing.inOut(Easing.cubic)) * 1500;
  if (r <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}px ${y}px, ${alpha(color, 0.9)} ${r}px, ${alpha(color, 0)} ${r + 190}px)`, opacity: r < 1500 ? 1 : 0 }} />
      <AbsoluteFill style={r < 1500 ? { clipPath: `circle(${r}px at ${x}px ${y}px)` } : undefined}>{children}</AbsoluteFill>
    </>
  );
};

/** Taza: sube una ola de café y detrás llega el fondo nuevo. */
export const WaveWipe: React.FC<WipeProps> = ({ f, at, color, children }) => {
  const edge = (delay: number, phase: number, amp: number): Array<[number, number]> => {
    const y = lerp(2080, -160, go(f, at + delay, WIPE + 4, Easing.inOut(Easing.quad)));
    return Array.from({ length: 28 }, (_, i) => [i * 40, y + Math.sin(i * 0.36 + phase + f * 0.35) * amp] as [number, number]);
  };
  if (f <= at) return null;
  const done = f >= at + WIPE + 9;
  const close: Array<[number, number]> = [[1080, 1920], [0, 1920]];
  return (
    <>
      {done ? null : <AbsoluteFill style={{ background: color, clipPath: poly([...edge(0, 0, 46), ...close]) }} />}
      <AbsoluteFill style={done ? undefined : { clipPath: poly([...edge(4, 1.7, 34), ...close]) }}>{children}</AbsoluteFill>
    </>
  );
};

/** Mochila: la pantalla se abre como una cremallera. */
export const ZipWipe: React.FC<WipeProps> = ({ f, at, color, children }) => {
  const slider = go(f, at, WIPE + 2, Easing.inOut(Easing.quad)) * 2300 - 60;
  if (f <= at) return null;
  const spread = go(f, at + 3, WIPE + 3, Easing.in(Easing.quad)) * 700;
  const done = spread >= 700;
  const half = (y: number) => (y > slider ? 0 : ((slider - y) / 2300) ** 0.8 * 420 + spread * clamp((slider - y) / 500));
  const ys = Array.from({ length: 41 }, (_, i) => i * 48);
  const tape = "#0d2b26";
  return (
    <>
      <AbsoluteFill style={done ? undefined : { clipPath: poly([...ys.map((y) => [540 - half(y), y] as [number, number]), ...[...ys].reverse().map((y) => [540 + half(y), y] as [number, number])]) }}>{children}</AbsoluteFill>
      {done ? null : (
        <Draw>
          {[-1, 1].map((side) => (
            <g key={side}>
              <polyline points={ys.map((y) => `${540 + side * (half(y) + 16)},${y}`).join(" ")} fill="none" stroke={tape} strokeWidth={34} />
              {ys.flatMap((y) => [y, y + 24]).map((y, i) => (
                <rect key={i} x={540 + side * half(y) - 15 + (y > slider ? side * 5 : 0)} y={y + (side > 0 ? 12 : 0)} width={30} height={11} rx={4} fill={color} />
              ))}
            </g>
          ))}
          <g transform={`translate(540 ${slider})`}>
            <rect x={-34} y={-46} width={68} height={86} rx={20} fill="#c98a1b" />
            <rect x={-15} y={24} width={30} height={130} rx={15} fill="#9e4a3a" />
          </g>
        </Draw>
      )}
    </>
  );
};

/** Gafas de frente (`frente`, sin cristales), en unidades de la foto: contorno de los dos huecos. */
const HOLE = { dx: 232, y: 527, r: 166, low: 597, corner: 36 };
const holes = ({ x, y, s, r = 0 }: Pose) => {
  const [cos, sin] = [Math.cos((r * Math.PI) / 180), Math.sin((r * Math.PI) / 180)];
  const at = (u: number, v: number) => {
    const [a, b] = [((u - 500) * s) / 1000, ((v - 500) * s) / 1000];
    return `${(x + a * cos - b * sin).toFixed(1)} ${(y + a * sin + b * cos).toFixed(1)}`;
  };
  const one = (cx: number) => {
    const arc = Array.from({ length: 41 }, (_, i) => at(cx - Math.cos((i / 40) * Math.PI) * HOLE.r, HOLE.y - Math.sin((i / 40) * Math.PI) * HOLE.r));
    const [l, t, b, c] = [cx - HOLE.r, cx + HOLE.r, HOLE.low, HOLE.corner];
    return `M${arc.join("L")}L${at(t, b - c)}Q${at(t, b)} ${at(t - c, b)}L${at(l + c, b)}Q${at(l, b)} ${at(l, b - c)}Z`;
  };
  return `path("${one(500 - HOLE.dx)}${one(500 + HOLE.dx)}")`;
};
/** Mira por las gafas: lo de dentro solo se ve por los cristales. */
export const Lens: React.FC<{ pose: Pose; tint?: string; children: ReactNode }> = ({ pose, tint, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: holes(pose) }}>{children}{tint ? <AbsoluteFill style={{ background: tint }} /> : null}</AbsoluteFill>
    <Item pose={{ x: 540, y: 960, s: 1000 }} src={shot("gafas", "frente", 0)} style={{ transform: `translate(${pose.x - 540}px, ${pose.y - 960}px) rotate(${pose.r ?? 0}deg) scale(${pose.s / 1000})` }} />
  </>
);
/** Las gafas vienen hacia la cámara hasta que el cristal derecho llena la pantalla. */
export const LENS_IN = 14;
export const lensDive = (f: number, at: number, from: Pose): Pose => {
  const t = clamp((f - at) / LENS_IN);
  const s = from.s * (11500 / from.s) ** (t ** 1.25);
  const aim = go(f, at, 7, Easing.out(Easing.quad));
  const r = lerp(from.r ?? 0, 0, aim);
  return { x: lerp(from.x, 540 - 0.232 * s, aim), y: lerp(from.y, 960 + 0.012 * s, aim), s, r: r + Math.sin(t * Math.PI) * -5 };
};
/** Gafas: de dónde salen en cada corte (donde estaba el producto). */
const LENS_FROM: Record<number, Pose> = { 83: { x: 540, y: 1150, s: 1080 }, 158: { x: 540, y: 1000, s: 1000, r: -6 }, 218: { x: 540, y: 960, s: 1080 }, 293: { x: 540, y: 1150, s: 960, r: 5 } };
export const LensWipe: React.FC<WipeProps> = ({ f, at, color, children }) => {
  if (f < at) return null;
  if (f >= at + LENS_IN) return <AbsoluteFill>{children}</AbsoluteFill>;
  return <Lens pose={lensDive(f, at, LENS_FROM[at] ?? { x: 540, y: 1000, s: 1000 })} tint={alpha(color, 0.45 * (1 - go(f, at, 9)))}>{children}</Lens>;
};

/** Pone los fondos uno sobre otro con la transición del producto en cada corte. */
export const Backs: React.FC<{ f: number; wipe: React.FC<WipeProps>; color: string; scenes: ReactNode[] }> = ({ f, wipe: Wipe, color, scenes }) => (
  <>
    {scenes.map((scene, i) => {
      const at = (CUTS[i] as number) - WIPE / 2 - 2;
      const next = CUTS[i + 1];
      if (next !== undefined && f > next + WIPE + 6) return null;
      return i === 0 ? <AbsoluteFill key={i}>{scene}</AbsoluteFill> : <Wipe key={i} f={f} at={at} color={color}>{scene}</Wipe>;
    })}
  </>
);
export const fade = (f: number, a: number, b: number, c: number, d: number) => interpolate(f, [a, b, c, d], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
