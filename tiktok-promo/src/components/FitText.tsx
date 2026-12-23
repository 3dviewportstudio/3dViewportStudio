import type { CSSProperties } from "react";
import { fitText } from "../theme/fitText";
import { fontFamily } from "../theme/font";

type Props = {
  text: string;
  maxWidth: number;
  maxHeight: number;
  maxFontSize: number;
  maxLines?: number;
  weight?: 700 | 800 | 900;
  family?: string;
  lineHeight?: number;
  /** En em. */
  letterSpacing?: number;
  /** Estilo por línea (animación escalonada, resaltados...). */
  lineStyle?: (index: number, total: number) => CSSProperties;
  style?: CSSProperties;
};

/** Texto que se encoge y reparte en líneas para caber siempre en su caja. */
export const FitText: React.FC<Props> = ({
  text, maxWidth, maxHeight, maxFontSize, maxLines = 1, weight = 800,
  lineHeight = 1.08, letterSpacing = -0.005, lineStyle, style, family = fontFamily,
}) => {
  const { fontSize, lines } = fitText({
    text, maxWidth, maxHeight, maxFontSize, maxLines, weight, lineHeight, letterSpacing, family,
  });
  return (
    <div style={{ fontFamily: family, fontWeight: weight, fontSize, lineHeight, letterSpacing: `${letterSpacing}em`, ...style }}>
      {lines.map((line, i) => (
        <div key={i} style={{ whiteSpace: "nowrap", width: "fit-content", ...lineStyle?.(i, lines.length) }}>
          {line}
        </div>
      ))}
    </div>
  );
};
