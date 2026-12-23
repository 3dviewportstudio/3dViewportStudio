import type { CSSProperties } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import type { Product } from "../types";
import { RADIUS, SHADOW } from "../theme/layout";

type Props = {
  product: Product;
  size: number;
  /** De pie sobre algo: sombra de contacto y sin flotar. */
  grounded?: boolean;
  /** Apertura de la cremallera, de 0 a 1. */
  open?: number;
  brightness?: number;
  style?: CSSProperties;
};

const isUrl = (path: string) => /^https?:\/\//.test(path);
/** Las fotos JPG no tienen transparencia: se enmarcan en tarjeta en vez de flotar. */
const isPhoto = (path: string) => /\.jpe?g($|\?)/i.test(path);

export const ProductShot: React.FC<Props> = ({ product, size, grounded = false, open = 0, brightness = 1, style }) => {
  const frame = useCurrentFrame();
  const { imagePath, openFrames } = product;
  const y = grounded ? 0 : Math.sin(frame / 16) * size * 0.01;
  const step = openFrames ? Math.round(Math.min(Math.max(open, 0), 1) * (openFrames - 1)) : 0;
  const src = openFrames ? imagePath.replace(/\.png$/, `-${String(step).padStart(2, "0")}.png`) : imagePath;
  const photo = isPhoto(imagePath);
  return (
    <div style={{ position: "absolute", width: size, height: size, ...style }}>
      {grounded && !photo ? (
        <div style={{ position: "absolute", left: "14%", right: "14%", bottom: "-3.5%", height: "11%", background: "radial-gradient(closest-side, rgba(0,0,0,0.5), rgba(0,0,0,0.18) 60%, rgba(0,0,0,0))" }} />
      ) : null}
      <Img
        src={isUrl(src) ? src : staticFile(src)}
        style={{
          position: "absolute", width: "100%", height: "100%", objectFit: photo ? "cover" : "contain",
          transform: `translateY(${y}px)`, filter: brightness === 1 ? undefined : `brightness(${brightness})`,
          ...(photo ? { borderRadius: RADIUS, boxShadow: SHADOW } : {}),
        }}
      />
      {product.effect === "vapor" && grounded ? <Steam size={size} /> : null}
    </div>
  );
};

/** Tres hilos de vapor que suben desde la tapa. */
const Steam: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 100 40" style={{ position: "absolute", left: "10%", top: -size * 0.12, width: "64%", height: size * 0.22, overflow: "visible", filter: `blur(${size * 0.008}px)` }}>
      {[34, 50, 66].map((x, i) => {
        const t = ((frame + 20 + i * 17) % 52) / 52;
        const sway = Math.sin(frame / 14 + i * 2) * 3;
        const top = 36 - t * 46;
        return (
          <path
            key={x} fill="none" stroke="#ffffff" strokeWidth={2.6 + t * 3} strokeLinecap="round" opacity={Math.sin(t * Math.PI) * 0.8}
            d={`M${x} ${top + 16} C${x - 6 + sway} ${top + 10} ${x + 6 + sway} ${top + 6} ${x + sway} ${top}`}
          />
        );
      })}
    </svg>
  );
};
