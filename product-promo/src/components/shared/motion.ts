import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Progreso 0→1 con muelle sin rebote; `bouncy` para los golpes comerciales. */
export const useSpringIn = (delay = 0, durationInFrames = 26, bouncy = false) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    durationInFrames,
    config: bouncy ? {damping: 12, stiffness: 140, mass: 0.8} : {damping: 200},
  });
};

/** Progreso 0→1 al final de la escena (Sequence) en la que se usa. */
export const useExit = (length = 10) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(frame, [durationInFrames - length, durationInFrames], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
};

export const tween = (frame: number, start: number, end: number, from = 0, to = 1) =>
  interpolate(frame, [start, end], [from, to], {...clamp, easing: Easing.inOut(Easing.cubic)});
