import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fontFamily } from "../theme/font";

/** Marca de agua diagonal repetida, con deriva lenta para que no se pueda recortar ni tapar. */
export const Watermark: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const label = text?.trim() || "VIEWPORT STUDIO";
  // Los textos largos van más pequeños para que se lean enteros.
  const fontSize = Math.min(76, 1000 / label.length);
  const repeats = Math.max(4, Math.ceil(70 / (label.length + 3)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -760, top: -300, width: 2600, transform: "rotate(-30deg)" }}>
        {Array.from({ length: 9 }, (_, row) => (
          <div
            key={row}
            style={{
              height: 300, whiteSpace: "pre", fontFamily, fontWeight: 700, fontSize, letterSpacing: "0.08em",
              // Gris liso y sin contorno: se ve sobre claro y sobre oscuro sin ensuciar los textos.
              color: "rgba(128,128,128,0.34)",
              transform: `translateX(${(row % 2 ? -260 : 0) + (row % 2 ? -1 : 1) * frame * 0.4}px)`,
            }}
          >
            {`${label}   `.repeat(repeats)}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
