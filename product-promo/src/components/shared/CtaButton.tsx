import {interpolate, useCurrentFrame} from 'remotion';
import {alpha, type Palette} from './color';
import {FitLines} from './FitLines';
import {useSpringIn} from './motion';
import {CONTENT_WIDTH} from './video';

type Props = {text: string; palette: Palette; delay?: number};

/** Entra con rebote, late despacio y lo cruza un destello. */
export const CtaButton = ({text, palette, delay = 0}: Props) => {
  const frame = useCurrentFrame() - delay;
  const enter = useSpringIn(delay, 30, true);
  const settled = interpolate(frame, [30, 45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pulse = Math.sin((frame - 30) / 7) * settled;
  const shine = interpolate((frame - 24) % 60, [0, 30], [-40, 140], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 152,
        borderRadius: 76,
        overflow: 'hidden',
        color: palette.onAccent,
        backgroundColor: palette.accent,
        opacity: Math.min(1, enter * 2),
        transform: `translateY(${(1 - enter) * 120}px) scale(${1 + pulse * 0.018})`,
        boxShadow: `0 ${26 + pulse * 6}px ${60 + pulse * 14}px ${alpha(palette.accent, 0.4)}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${shine}%`,
          width: 140,
          transform: 'translateX(-50%) skewX(-20deg)',
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)',
        }}
      />
      <FitLines text={text} maxFontSize={58} weight={700} tracking={-0.01} width={CONTENT_WIDTH - 140} style={{position: 'relative'}} />
    </div>
  );
};
