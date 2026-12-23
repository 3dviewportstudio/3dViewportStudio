import { AbsoluteFill, useCurrentFrame } from "remotion";
import { alpha } from "../theme/color";
import { fontFamily } from "../theme/font";
import type { Scheme } from "../theme/scheme";

type Props = {
  scheme: Scheme;
  /** Texto gigante que desfila detrás del producto (p. ej. el descuento). */
  marquee?: string;
  rays?: boolean;
  /** Centro del foco de luz, en px. */
  focus: { x: number; y: number };
};

const RAYS = 14;

export const OfferBackground: React.FC<Props> = ({ scheme, marquee, rays = false, focus }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: scheme.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 900px at ${focus.x}px ${focus.y}px, ${scheme.bgLift}, ${scheme.bg} 60%, ${scheme.bgDeep} 130%)`,
        }}
      />
      {rays ? (
        <svg
          viewBox="-100 -100 200 200"
          style={{
            position: "absolute", width: 3200, height: 3200, left: focus.x - 1600, top: focus.y - 1600,
            transform: `rotate(${frame * 0.35}deg)`,
          }}
        >
          {Array.from({ length: RAYS }, (_, i) => {
            const a = (i / RAYS) * Math.PI * 2;
            const w = Math.PI / RAYS / 2;
            const p = (t: number) => `${Math.cos(t) * 140},${Math.sin(t) * 140}`;
            return <polygon key={i} points={`0,0 ${p(a - w)} ${p(a + w)}`} fill={alpha(scheme.pop, 0.1)} />;
          })}
        </svg>
      ) : null}
      {marquee
        ? [0, 1, 2, 3].map((row) => (
            <div
              key={row}
              style={{
                position: "absolute", top: 640 + row * 300, left: -900,
                whiteSpace: "pre", fontFamily, fontWeight: 800, fontSize: 300, lineHeight: 1,
                letterSpacing: "-0.04em", color: alpha(scheme.fg, 0.07),
                transform: `translateX(${(row % 2 ? 1 : -1) * frame * 5}px)`,
              }}
            >
              {`${marquee}  `.repeat(9)}
            </div>
          ))
        : null}
    </AbsoluteFill>
  );
};
