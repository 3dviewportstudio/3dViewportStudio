import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { displayFamily } from "../theme/font";
import { CONTENT_WIDTH, HEADLINE_TOP, SAFE } from "../theme/layout";
import { pop, SMOOTH } from "../theme/motion";
import { FitText } from "./FitText";

type Props = { text: string; colors: [string, string]; maxHeight: number; maxFontSize?: number; maxLines?: number; at?: number };

/** Titular gigante. Cada línea sube desde detrás de su borde; la última va en el color de acento. */
export const Headline: React.FC<Props> = ({ text, colors, maxHeight, maxFontSize = 270, maxLines = 2, at = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: HEADLINE_TOP, width: CONTENT_WIDTH, height: maxHeight }}>
      <FitText
        text={text} family={displayFamily} weight={900} letterSpacing={-0.012} lineHeight={0.9}
        maxWidth={CONTENT_WIDTH} maxHeight={maxHeight} maxFontSize={maxFontSize} maxLines={maxLines}
        lineStyle={(i, total) => {
          const p = pop(frame, fps, at + i * 4, SMOOTH);
          return {
            margin: "0 auto", color: i === total - 1 ? colors[1] : colors[0],
            transform: `translateY(${interpolate(p, [0, 1], [90, 0])}px)`, opacity: Math.min(1, p * 1.8),
          };
        }}
      />
    </div>
  );
};
