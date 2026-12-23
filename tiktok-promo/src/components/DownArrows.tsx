import { useCurrentFrame, useVideoConfig } from "remotion";
import { pop } from "../theme/motion";
import type { Scheme } from "../theme/scheme";

/** Flechas en cascada hacia abajo: señalan el carrito de TikTok Shop. */
export const DownArrows: React.FC<{ scheme: Scheme; at: number; width: number }> = ({ scheme, at, width }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const enter = pop(frame, fps, at);
  const t = frame - at;
  return (
    <svg
      viewBox="0 0 100 92" width={width} height={width * 0.92}
      style={{ overflow: "visible", transform: `translateY(${(1 - enter) * -60 + Math.sin(t / 4.8) * 8}px)`, opacity: enter }}
    >
      {[0, 1, 2].map((i) => (
        <path
          key={i} d={`M12 ${8 + i * 26} 50 ${34 + i * 26} 88 ${8 + i * 26}`} fill="none" stroke={scheme.pop}
          strokeWidth={15} strokeLinecap="round" strokeLinejoin="round"
          opacity={0.4 + 0.6 * Math.max(0, Math.cos(t / 4.8 - i * 2.09))}
        />
      ))}
    </svg>
  );
};
