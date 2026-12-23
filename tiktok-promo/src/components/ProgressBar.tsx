import { useCurrentFrame, useVideoConfig } from "remotion";
import { alpha } from "../theme/color";

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute", top: 36, left: 40, right: 40, height: 12, borderRadius: 6, overflow: "hidden",
        background: alpha("#000000", 0.35), boxShadow: "0 0 0 2px rgba(255,255,255,0.18)",
      }}
    >
      <div style={{ width: `${((frame + 1) / durationInFrames) * 100}%`, height: "100%", borderRadius: 6, background: "#ffffff" }} />
    </div>
  );
};
