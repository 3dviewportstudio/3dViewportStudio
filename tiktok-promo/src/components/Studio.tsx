import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { alpha, mix } from "../theme/color";
import type { Scheme } from "../theme/scheme";

type Props = {
  scheme: Scheme;
  /** Color del disco de detrás del producto. Sin él, solo luz. */
  disc?: string;
  /** Centro del disco o de la luz, en px. */
  focus: { x: number; y: number };
  /** Radio del disco. */
  radius?: number;
  /** Luz que da el propio producto, de 0 a 1. */
  light?: number;
  children?: ReactNode;
};

/** Grano finísimo: evita las franjas que deja la compresión en los degradados. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.4 -0.4"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>',
)}")`;

/** Fondo de plató: pared con luz suave, disco de color y, delante, lo que se le ponga. */
export const Studio: React.FC<Props> = ({ scheme, disc, focus, radius = 500, light = 0, children }) => (
  <AbsoluteFill style={{ background: scheme.bg, overflow: "hidden" }}>
    <AbsoluteFill
      style={{ background: `radial-gradient(circle 1250px at ${focus.x}px ${focus.y}px, ${scheme.bgLift}, ${scheme.bg} 55%, ${scheme.bgDeep})` }}
    />
    {disc ? (
      <div
        style={{
          position: "absolute", left: focus.x - radius, top: focus.y - radius, width: radius * 2, height: radius * 2, borderRadius: "50%",
          background: `linear-gradient(160deg, ${mix(disc, "#ffffff", 0.22)}, ${disc} 55%, ${mix(disc, "#000000", 0.07)})`,
        }}
      />
    ) : null}
    {light > 0 ? (
      <AbsoluteFill
        style={{
          opacity: light,
          background: `radial-gradient(circle 1150px at ${focus.x}px ${focus.y}px, ${alpha(scheme.accent, 0.85)}, ${alpha(scheme.accent, 0.42)} 38%, ${alpha(scheme.accent, 0.1)} 75%, transparent)`,
        }}
      />
    ) : null}
    <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.1, mixBlendMode: "overlay" }} />
    {children}
  </AbsoluteFill>
);

/** Pedestal redondo que llega hasta abajo: apoya el producto y llena la parte que tapa la descripción de TikTok. */
export const Podium: React.FC<{ scheme: Scheme; top: number; width: number; light?: number }> = ({ scheme, top, width, light = 0 }) => {
  const ry = width * 0.1;
  const color = scheme.podium;
  const face = mix(color, "#ffffff", 0.16);
  // La sombra tira al color del fondo: con negro puro el pedestal claro quedaba gris sucio.
  const shade = mix(scheme.bg, "#000000", 0.45);
  const left = (1080 - width) / 2;
  return (
    <>
      <div
        style={{
          position: "absolute", left, top, width, bottom: -10,
          background: `linear-gradient(90deg, ${mix(color, shade, 0.34)}, ${color} 26%, ${mix(color, "#ffffff", 0.1)} 46%, ${color} 68%, ${mix(color, shade, 0.44)})`,
        }}
      />
      <div style={{ position: "absolute", left, top: top - ry, width, height: ry * 2, borderRadius: "50%", background: `linear-gradient(180deg, ${color}, ${face})`, boxShadow: `inset 0 -3px 0 ${alpha("#ffffff", 0.28)}` }} />
      {light > 0 ? (
        <div style={{ position: "absolute", left, top: top - ry, width, height: ry * 2, borderRadius: "50%", opacity: light, background: `radial-gradient(closest-side, ${alpha(mix(scheme.accent, "#ffffff", 0.35), 0.95)}, ${alpha(scheme.accent, 0.25)} 75%, transparent)` }} />
      ) : null}
    </>
  );
};
