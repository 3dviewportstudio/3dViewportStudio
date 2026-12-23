import type { CSSProperties } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { RADIUS, SHADOW } from "../theme/layout";

type Props = { imagePath: string; size: number; float?: number; open?: number; openFrames?: number; style?: CSSProperties };

const isUrl = (path: string) => /^https?:\/\//.test(path);
/** Las fotos JPG no tienen transparencia: se enmarcan en tarjeta en vez de flotar. */
const isPhoto = (path: string) => /\.jpe?g($|\?)/i.test(path);

export const ProductShot: React.FC<Props> = ({ imagePath, size, float = 10, open = 0, openFrames, style }) => {
  const frame = useCurrentFrame();
  const y = Math.sin(frame / 16) * float;
  const step = openFrames ? Math.round(Math.min(Math.max(open, 0), 1) * (openFrames - 1)) : 0;
  const src = openFrames ? imagePath.replace(/\.png$/, `-${String(step).padStart(2, "0")}.png`) : imagePath;
  const photo = isPhoto(imagePath);
  return (
    <div style={{ position: "relative", width: size, height: size, ...style }}>
      {photo ? null : (
        <div
          style={{
            position: "absolute", left: "18%", right: "18%", bottom: "-3%", height: "10%",
            background: "radial-gradient(closest-side, rgba(0,0,0,0.42), rgba(0,0,0,0))",
            transform: `scale(${1 - y / 160})`,
          }}
        />
      )}
      <Img
        src={isUrl(src) ? src : staticFile(src)}
        style={{
          position: "absolute", width: "100%", height: "100%",
          objectFit: photo ? "cover" : "contain",
          transform: `translateY(${y}px) rotate(${Math.sin(frame / 23) * 1.2}deg)`,
          ...(photo ? { borderRadius: RADIUS, boxShadow: SHADOW } : {}),
        }}
      />
    </div>
  );
};
