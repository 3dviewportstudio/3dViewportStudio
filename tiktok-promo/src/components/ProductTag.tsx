import { useCurrentFrame, useVideoConfig } from "remotion";
import { RADIUS, SHADOW } from "../theme/layout";
import { pop } from "../theme/motion";
import type { Scheme } from "../theme/scheme";
import { FitText } from "./FitText";

type Props = { brand: string; name: string; scheme: Scheme; maxWidth: number; at: number };

/** Tarjeta con marca y nombre que entra desde la izquierda. */
export const ProductTag: React.FC<Props> = ({ brand, name, scheme, maxWidth, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, at);
  const inner = maxWidth - 88;
  return (
    <div
      style={{
        width: "fit-content", padding: "26px 44px 30px", borderRadius: RADIUS, boxShadow: SHADOW,
        background: scheme.card, color: scheme.onCard, transform: `translateX(${(1 - p) * -1000}px)`,
      }}
    >
      <FitText text={brand} maxWidth={inner} maxHeight={44} maxFontSize={36} weight={700} letterSpacing={0} style={{ opacity: 0.75 }} />
      <FitText text={name} maxWidth={inner} maxHeight={110} maxFontSize={60} maxLines={2} />
    </div>
  );
};
