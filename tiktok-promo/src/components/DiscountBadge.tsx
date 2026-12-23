import { useCurrentFrame, useVideoConfig } from "remotion";
import { pop } from "../theme/motion";
import type { Scheme } from "../theme/scheme";
import { FitText } from "./FitText";

const POINTS = 18;
const burst = Array.from({ length: POINTS * 2 }, (_, i) => {
  const r = i % 2 === 0 ? 50 : 43.5;
  const a = (i / (POINTS * 2)) * Math.PI * 2;
  return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
}).join(" ");

type Props = { text: string; scheme: Scheme; size: number; at: number };

/** Sello de descuento que cae de golpe en el fotograma `at`. */
export const DiscountBadge: React.FC<Props> = ({ text, scheme, size, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = pop(frame, fps, at);
  const scale = 2.4 - 1.4 * p;
  return (
    <div
      style={{
        position: "relative", width: size, height: size,
        transform: `scale(${scale}) rotate(${-30 + p * 20 + Math.sin(frame / 9) * 2}deg)`,
        opacity: Math.min(1, (frame - at + 1) / 3),
        filter: "drop-shadow(0 16px 24px rgba(0,0,0,0.3))",
      }}
    >
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <polygon points={burst} fill={scheme.pop} strokeLinejoin="round" stroke={scheme.pop} strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: scheme.onPop }}>
        <FitText text={text} maxWidth={size * 0.76} maxHeight={size * 0.5} maxFontSize={size * 0.34} maxLines={2} style={{ textAlign: "center" }} lineStyle={() => ({ margin: "0 auto" })} />
      </div>
    </div>
  );
};
