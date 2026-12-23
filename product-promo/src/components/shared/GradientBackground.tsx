import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, mix, type Palette} from './color';

/** Degradado con dos focos de acento que derivan despacio. */
export const GradientBackground = ({palette}: {palette: Palette}) => {
  const frame = useCurrentFrame();
  const x1 = 78 + Math.sin(frame / 70) * 16;
  const y1 = 16 + Math.cos(frame / 90) * 8;
  const x2 = 14 + Math.cos(frame / 80) * 14;
  const y2 = 88 + Math.sin(frame / 65) * 8;

  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(900px 900px at ${x1}% ${y1}%, ${alpha(palette.accent, 0.17)}, ${alpha(palette.accent, 0)})`,
          `radial-gradient(1000px 1000px at ${x2}% ${y2}%, ${alpha(palette.accent, 0.12)}, ${alpha(palette.accent, 0)})`,
          `linear-gradient(${165 + Math.sin(frame / 100) * 12}deg, ${palette.background}, ${mix(palette.background, palette.accent, 0.07)})`,
        ].join(', '),
      }}
    />
  );
};
