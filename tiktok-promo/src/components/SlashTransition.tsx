import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

type Props = { cutAt: number; colors: [string, string]; half?: number };

/** Dos franjas inclinadas que cruzan la pantalla y tapan el corte en `cutAt`. */
export const SlashTransition: React.FC<Props> = ({ cutAt, colors, half = 6 }) => {
  const frame = useCurrentFrame();
  const t = frame - cutAt;
  if (t < -half - 2 || t > half + 2) return null;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {colors.map((color, i) => {
        const x = interpolate(t + (i === 0 ? 2 : 0), [-half, 0, half], [-2100, -360, 1500], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.linear,
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute", top: -20, bottom: -20, left: 0, width: 1800, background: color,
              transform: `translateX(${x}px) skewX(-12deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
