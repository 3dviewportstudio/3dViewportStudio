import {useCurrentFrame, useVideoConfig} from 'remotion';
import {MARGIN} from './video';

export const ProgressBar = ({color}: {color: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = frame / (durationInFrames - 1);

  return (
    <div
      style={{
        position: 'absolute',
        top: 72,
        left: MARGIN,
        right: MARGIN,
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
        backgroundColor: 'rgba(140, 140, 140, 0.4)',
      }}
    >
      <div
        style={{
          height: '100%',
          borderRadius: 4,
          backgroundColor: color,
          transform: `translateX(${(progress - 1) * 100}%)`,
        }}
      />
    </div>
  );
};
