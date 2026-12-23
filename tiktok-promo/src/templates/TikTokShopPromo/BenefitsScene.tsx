import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EXAMPLE_SPACE } from "../../components/ExampleLabel";
import { featureFontSize, FeatureRow } from "../../components/FeatureRow";
import { FitText } from "../../components/FitText";
import { OfferBackground } from "../../components/OfferBackground";
import { ProductShot } from "../../components/ProductShot";
import { CONTENT_WIDTH, RADIUS, SAFE, SHADOW } from "../../theme/layout";
import { openClose, pop, SMOOTH, tween } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { BENEFIT_STARTS, SCENES, ZIP } from "./timing";

const BASE_STAGE = 750;
const ROW = 186;
const GAP = 20;
/** Un encuadre por beneficio. El producto siempre cabe entero y no toca la etiqueta del nombre. */
const SHOTS = [
  { scale: 0.96, x: 0, y: 12, rotate: -4 },
  { scale: 1, x: 0, y: 8, rotate: 4 },
  { scale: 1, x: 0, y: 8, rotate: -4 },
] as const;

export const BenefitsScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { base, flip } = theme;
  const space = product.exampleLabel ? EXAMPLE_SPACE : 0;
  const STAGE = BASE_STAGE - space;
  const STAGE_TOP = SAFE.top + 30 + space;
  const shotSize = 630 - space;
  const moves = BENEFIT_STARTS.map((at, i) => (i === 0 ? 1 : pop(frame, fps, at, SMOOTH)));
  const camera = (key: "scale" | "x" | "y" | "rotate") =>
    SHOTS.reduce((value, shot, i) => value + (shot[key] - value) * (moves[i] as number), 0);
  const stages = [flip.bg, base.bgLift, flip.bg];
  // El color ya asentado va en el propio marco para que no asome el anterior en las esquinas.
  const settled = BENEFIT_STARTS.filter((at, i) => i === 0 || frame >= at + 10).length - 1;
  const enter = pop(frame, fps, 0, SMOOTH);
  const fontSize = featureFontSize(product.features, CONTENT_WIDTH, ROW);
  return (
    <AbsoluteFill>
      <OfferBackground scheme={base} focus={{ x: 540, y: 1200 }} />
      <div
        style={{
          position: "absolute", left: SAFE.left, top: STAGE_TOP, width: CONTENT_WIDTH, height: STAGE,
          borderRadius: RADIUS + 12, overflow: "hidden", boxShadow: SHADOW, background: stages[settled],
          transform: `scale(${0.88 + 0.12 * enter})`,
        }}
      >
        {stages.slice(1).map((color, i) => {
          const p = tween(frame, BENEFIT_STARTS[i + 1] as number, 10);
          return p <= 0 || p >= 1 ? null : (
            <AbsoluteFill key={i} style={{ background: color, clipPath: `circle(${p * 150}% at 0% 100%)` }} />
          );
        })}
        <ProductShot
          imagePath={product.imagePath}
          openFrames={product.openFrames}
          open={openClose(frame, ZIP.benefits, ZIP.length)}
          size={shotSize}
          style={{
            position: "absolute", left: (CONTENT_WIDTH - shotSize) / 2, top: (STAGE - shotSize) / 2,
            transform: `translate(${camera("x")}px, ${camera("y")}px) scale(${camera("scale") + frame * 0.0001}) rotate(${camera("rotate")}deg)`,
          }}
        />
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: STAGE_TOP - 38, width: CONTENT_WIDTH, display: "flex", justifyContent: "center", opacity: enter }}>
        <div style={{ padding: "14px 36px", borderRadius: 999, background: base.card, color: base.onCard, boxShadow: SHADOW }}>
          <FitText text={product.name} maxWidth={CONTENT_WIDTH - 112} maxHeight={48} maxFontSize={38} weight={700} letterSpacing={-0.01} />
        </div>
      </div>
      {product.features.map((feature, i) => (
        <div key={i} style={{ position: "absolute", left: SAFE.left, top: STAGE_TOP + STAGE + 26 + i * (ROW + GAP) }}>
          <FeatureRow
            index={i + 1} text={feature} scheme={base} width={CONTENT_WIDTH} height={ROW}
            fontSize={fontSize}
            at={BENEFIT_STARTS[i] as number}
            until={BENEFIT_STARTS[i + 1] ?? SCENES.benefits.durationInFrames}
          />
        </div>
      ))}
    </AbsoluteFill>
  );
};
