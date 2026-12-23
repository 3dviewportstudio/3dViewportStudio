import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Palette} from '../shared/color';
import {FitLines} from '../shared/FitLines';
import {useExit} from '../shared/motion';
import {MARGIN} from '../shared/video';

type Props = {brand: string; palette: Palette};

/** 0–3 s: la marca sube letra a letra sobre la foto. */
export const IntroScene = ({brand, palette}: Props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const exit = useExit(12);
  // Una marca larga en una sola línea quedaría diminuta.
  const isLong = brand.length > 16;

  return (
    <div
      style={{
        position: 'absolute',
        left: MARGIN,
        top: 150,
        height: 260,
        display: 'flex',
        alignItems: 'center',
        color: palette.text,
        opacity: 1 - exit,
        transform: `translateY(${exit * -80}px)`,
      }}
    >
      <FitLines
        text={brand}
        maxFontSize={isLong ? 104 : 210}
        maxLines={isLong ? 2 : 1}
        tracking={-0.04}
        lineHeight={1.25}
        renderLine={(line) => (
          <span style={{display: 'inline-block', overflow: 'hidden', paddingRight: '0.06em'}}>
            {[...line].map((letter, index) => {
              const rise = spring({
                frame: frame - index * 1.5,
                fps,
                durationInFrames: 24,
                config: {damping: 200},
              });
              return (
                <span
                  key={index}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'pre',
                    transform: `translateY(${(1 - rise) * 110}%)`,
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        )}
      />
    </div>
  );
};
