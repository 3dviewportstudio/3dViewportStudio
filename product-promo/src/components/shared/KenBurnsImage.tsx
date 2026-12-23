import {Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

type Props = {
  src: string;
  fit: 'cover' | 'contain';
  shadow?: string;
};

/** Zoom lento y continuo; la foto nunca se queda quieta. */
export const KenBurnsImage = ({src, fit, shadow}: Props) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.16]);

  return (
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: fit,
        transform: `scale(${scale})`,
        filter: shadow ? `drop-shadow(0 40px 50px ${shadow})` : undefined,
      }}
    />
  );
};
