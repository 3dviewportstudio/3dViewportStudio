import {interpolate, useCurrentFrame} from 'remotion';
import type {Palette} from '../shared/color';
import {FitLines} from '../shared/FitLines';
import {tween, useExit, useSpringIn} from '../shared/motion';
import {CONTENT_WIDTH, MARGIN} from '../shared/video';

const FIRST_DELAY = 8;
const STAGGER = 52;
const ROW_HEIGHT = 200;
const LINE_GAP = 52;

type FeatureProps = {text: string; index: number; total: number; palette: Palette};

const Feature = ({text, index, total, palette}: FeatureProps) => {
  const frame = useCurrentFrame();
  const delay = FIRST_DELAY + index * STAGGER;
  const enter = useSpringIn(delay, 28);
  const isLast = index === total - 1;
  // Cede el foco al llegar la siguiente; al final se leen las tres juntas.
  const dim = isLast ? 0 : tween(frame, delay + STAGGER - 4, delay + STAGGER + 10);
  const recap = tween(frame, FIRST_DELAY + total * STAGGER - 12, FIRST_DELAY + total * STAGGER);

  return (
    <div
      style={{
        height: ROW_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        opacity: enter * interpolate(dim - recap, [0, 1], [1, 0.4], {extrapolateLeft: 'clamp'}),
        transform: `translateX(${(1 - enter) * 90}px)`,
      }}
    >
      <FitLines
        text={text}
        maxFontSize={72}
        maxLines={2}
        weight={700}
        lineHeight={1.15}
        width={CONTENT_WIDTH - LINE_GAP}
        style={{color: palette.text}}
      />
    </div>
  );
};

type Props = {features: string[]; palette: Palette};

/** 3–10 s: las características entran una a una junto a una línea que crece con ellas. */
export const FeaturesScene = ({features, palette}: Props) => {
  const frame = useCurrentFrame();
  const exit = useExit(12);
  const lineProgress = features.reduce((sum, _, index) => {
    const start = FIRST_DELAY + index * STAGGER;
    return sum + tween(frame, start - 4, start + 18) / features.length;
  }, 0);

  return (
    <div
      style={{
        position: 'absolute',
        left: MARGIN,
        top: 1060,
        width: CONTENT_WIDTH,
        paddingLeft: LINE_GAP,
        boxSizing: 'border-box',
        opacity: 1 - exit,
        transform: `translateY(${exit * 60}px)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 30,
          bottom: 30,
          width: 10,
          borderRadius: 5,
          backgroundColor: palette.accent,
          transformOrigin: 'top',
          transform: `scaleY(${lineProgress})`,
        }}
      />
      {features.map((text, index) => (
        <Feature key={index} text={text} index={index} total={features.length} palette={palette} />
      ))}
    </div>
  );
};
