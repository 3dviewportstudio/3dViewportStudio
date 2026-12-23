import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RADIUS, SHADOW } from "../theme/layout";
import { pop, punch, SMOOTH, tween } from "../theme/motion";
import type { Scheme } from "../theme/scheme";
import { FitText } from "./FitText";

type Props = {
  brand: string; name: string; price: string; oldPrice?: string; scheme: Scheme; width: number;
  timing: { enter: number; strike: number; price: number; pulse: number };
};

const PAD = 48;

export const PriceCard: React.FC<Props> = ({ brand, name, price, oldPrice, scheme, width, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps, timing.enter, SMOOTH);
  const hit = pop(frame, fps, timing.price);
  const strike = tween(frame, timing.strike, 7);
  const inner = width - PAD * 2 - 6;
  return (
    <div
      style={{
        width, boxSizing: "border-box", padding: `38px ${PAD}px 34px`, borderRadius: RADIUS, boxShadow: SHADOW,
        background: scheme.card, color: scheme.onCard,
        // Borde suave: separa la tarjeta de los fondos oscuros.
        border: `3px solid color-mix(in srgb, ${scheme.onCard} 22%, transparent)`,
        display: "flex", flexDirection: "column", alignItems: "center",
        transform: `translateY(${(1 - enter) * 500}px) scale(${1 + punch(frame, timing.price + 2) * 0.03})`,
        opacity: Math.min(1, enter * 2),
      }}
    >
      <FitText text={brand} maxWidth={inner} maxHeight={60} maxFontSize={46} letterSpacing={-0.01} />
      {name === brand ? null : (
        <FitText text={name} maxWidth={inner} maxHeight={88} maxFontSize={38} maxLines={2} weight={700} letterSpacing={0} lineStyle={() => ({ margin: "0 auto" })} style={{ opacity: 0.85, marginTop: 4 }} />
      )}
      {oldPrice ? (
        <div style={{ position: "relative", width: "fit-content", marginTop: 18 }}>
          <FitText text={oldPrice} maxWidth={inner} maxHeight={90} maxFontSize={76} weight={700} style={{ opacity: 0.72 }} />
          <div
            style={{
              position: "absolute", left: -10, right: -10, top: "52%", height: 10, borderRadius: 5, background: "#FF3B4E",
              transform: `rotate(-2deg) scaleX(${strike})`, transformOrigin: "left center",
            }}
          />
        </div>
      ) : null}
      <div
        style={{
          transform: `scale(${interpolate(hit, [0, 1], [1.12, 1]) + punch(frame, timing.pulse, 14) * 0.06})`,
          transformOrigin: "center",
          opacity: frame < timing.price ? 0 : Math.min(1, (frame - timing.price + 1) / 3),
        }}
      >
        <FitText text={price} maxWidth={inner} maxHeight={210} maxFontSize={200} lineHeight={1.02} letterSpacing={0} style={{ color: scheme.accent }} />
      </div>
    </div>
  );
};
