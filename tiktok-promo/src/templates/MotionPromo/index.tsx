import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ExampleLabel } from "../../components/ExampleLabel";
import { Music } from "../../components/Music";
import { Watermark } from "../../components/Watermark";
import { useFontReady } from "../../theme/font";
import type { PromoProps } from "../../types";
import { Close } from "./Close";
import { LightWipe, TwistWipe, WaveWipe, ZipWipe } from "./kit";
import { Lumbrika } from "./Lumbrika";
import { Mochilunga } from "./Mochilunga";
import { Sorbalia } from "./Sorbalia";
import { Tazuro } from "./Tazuro";
import { CUTS, WIPE } from "./timing";

/** Vídeos de ejemplo con animación gráfica propia por producto. Los de clientes usan TikTokShopPromo. */
const FILMS = {
  lampara: { film: Lumbrika, wipe: LightWipe, wipeColor: "#ffffff", spin: 46 },
  taza: { film: Tazuro, wipe: WaveWipe, wipeColor: "#5A321C", spin: 40 },
  mochila: { film: Mochilunga, wipe: ZipWipe, wipeColor: "#F2A624", spin: 40 },
  botella: { film: Sorbalia, wipe: TwistWipe, wipeColor: "#FF6B4A", spin: 40 },
} as const;
const COLORS = {
  lampara: { light: "#D3EAFF", ink: "#0A1738", accent: "#4DB2FF", cta: "#1467C4" },
  taza: { light: "#DCEBFA", ink: "#122E6B", accent: "#F5BC62", cta: "#1F4FB5" },
  mochila: { light: "#FBE8C4", ink: "#123F37", accent: "#F2A624", cta: "#A8452F" },
  botella: { light: "#FFF1E3", ink: "#06363C", accent: "#7FE0CC", cta: "#C93A18", accents: 0.07, air: 0.9, py: 1025, raysBehind: true },
} as const;
const OTHERS = { lampara: [Tazuro, Mochilunga], taza: [Mochilunga, Lumbrika], mochila: [Lumbrika, Tazuro], botella: [Mochilunga, Lumbrika] } satisfies Record<keyof typeof FILMS, [React.FC<{ f: number }>, React.FC<{ f: number }>]>;

export const MotionPromo: React.FC<PromoProps> = ({ product, showWatermark }) => {
  const f = useCurrentFrame();
  const fontReady = useFontReady();
  const key = product.motion ?? "lampara";
  const { film: Film, wipe: Wipe, wipeColor, spin } = FILMS[key];
  const others: [React.FC<{ f: number }>, React.FC<{ f: number }>] = [OTHERS[key][0], OTHERS[key][1]];
  const last = CUTS[4];
  if (!fontReady) return <AbsoluteFill style={{ backgroundColor: product.backgroundColor }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: product.backgroundColor }}>
      {f < last + WIPE + 6 ? <Film f={f} /> : null}
      {f >= last - WIPE ? (
        <Wipe f={f} at={last - WIPE / 2 - 2} color={wipeColor}>
          <Close f={f} product={product} seq={key} spin={spin} {...COLORS[key]} film={Film} others={others} />
        </Wipe>
      ) : null}
      <Music path={product.musicPath} />
      {product.exampleLabel ? <ExampleLabel text={product.exampleLabel} /> : null}
      {showWatermark ? <Watermark text={product.watermarkText} /> : null}
    </AbsoluteFill>
  );
};
