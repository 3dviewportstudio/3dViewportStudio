import { useCurrentFrame, useVideoConfig } from "remotion";
import { Headline } from "../../components/Headline";
import { ProductShot } from "../../components/ProductShot";
import { Studio } from "../../components/Studio";
import { alpha } from "../../theme/color";
import { HEADLINE_TOP } from "../../theme/layout";
import { openClose, pop, SMOOTH, tween } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product, Shot } from "../../types";
import { PUSH, ZIP } from "./timing";

const DEFAULT_SHOTS: [Shot, Shot, Shot] = [
  { x: 0.5, y: 0.5, zoom: 0.98, rotate: -7 },
  { x: 0.5, y: 0.3, zoom: 1.45, rotate: 3 },
  { x: 0.5, y: 0.4, zoom: 1.2, rotate: 7 },
];
/** Con `zoom * (y - borde de arriba del producto) < 0.45` el producto no pisa el titular. */
const CENTER = { x: 540, y: 1130 };
const LEVELS = [PUSH + 2, PUSH + 16, PUSH + 30] as const;

/** Un beneficio = un plano a pantalla completa: titular arriba y el producto de cerca. */
export const BenefitScene: React.FC<{ product: Product; theme: Theme; index: 0 | 1 | 2; duration: number }> = ({ product, theme, index, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scheme = index === 1 ? theme.base : theme.flip;
  const shot = (product.shots ?? DEFAULT_SHOTS)[index];
  const lamp = product.effect === "luz";
  const levels = lamp && index === 1;
  const level = levels ? LEVELS.reduce((sum, at) => sum + tween(frame, at, 4), 0) / 3 : 0;
  const settle = pop(frame, fps, 2, SMOOTH);
  // Acercamiento continuo: el plano nunca se queda quieto.
  const zoom = shot.zoom * (0.9 + 0.1 * settle) * (1 + (frame / duration) * 0.05);
  const size = 1000 * zoom;
  const whole = shot.zoom < 1.2 && index !== 1;
  return (
    <Studio scheme={scheme} disc={whole ? theme.base.bg : undefined} focus={CENTER} radius={470} light={levels ? level : 0}>
      <ProductShot
        product={product} size={size}
        open={index === 0 ? openClose(frame, ZIP.benefits, ZIP.length) : 0}
        brightness={levels ? 0.62 + level * 0.46 : 1}
        style={{
          left: CENTER.x - shot.x * size, top: CENTER.y - shot.y * size,
          transform: `rotate(${(shot.rotate ?? 0) * (1.6 - 0.6 * settle)}deg)`, transformOrigin: `${shot.x * 100}% ${shot.y * 100}%`,
          filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.25))",
        }}
      />
      <Headline text={product.features[index]} colors={[scheme.fg, scheme.fg]} maxHeight={levels ? 320 : index === 0 ? 350 : 400} at={3} />
      {levels ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: HEADLINE_TOP + 345, display: "flex", justifyContent: "center", gap: 22 }}>
          {LEVELS.map((at) => {
            const on = tween(frame, at, 4);
            return <div key={at} style={{ width: 96, height: 24, borderRadius: 12, background: alpha("#ffffff", 0.22 + 0.78 * on), boxShadow: `0 0 ${34 * on}px ${scheme.accent}` }} />;
          })}
        </div>
      ) : null}
    </Studio>
  );
};
