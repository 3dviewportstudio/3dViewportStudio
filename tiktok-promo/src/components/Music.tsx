import { Html5Audio, interpolate, staticFile, useVideoConfig } from "remotion";

const DEFAULT_MUSIC = "audio/happy-dance.mp3";

/** Música de fondo con un fundido corto al final. */
export const Music: React.FC<{ path?: string }> = ({ path = DEFAULT_MUSIC }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Html5Audio
      src={/^https?:\/\//.test(path) ? path : staticFile(path)}
      volume={(f) => interpolate(f, [durationInFrames - 12, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};
