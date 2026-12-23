import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fontFamily } from "../theme/font";

/** Marca de agua diagonal repetida, con deriva lenta para que no se pueda recortar ni tapar. */
export const Watermark: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const label = text?.trim() || "VIEWPORT STUDIO 3D";
  // Los textos largos van más pequeños para que se lean enteros.
  const fontSize = Math.min(92, 1150 / label.length);
  const repeats = Math.max(4, Math.ceil(70 / (label.length + 3)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -760, top: -300, width: 2600, transform: "rotate(-30deg)" }}>
        {Array.from({ length: 12 }, (_, row) => (
          <div
            key={row}
            style={{
              height: 220, whiteSpace: "pre", fontFamily, fontWeight: 900, fontSize, letterSpacing: "0.04em",
              color: "rgba(255,255,255,0.3)", WebkitTextStroke: "2px rgba(0,0,0,0.28)",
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
