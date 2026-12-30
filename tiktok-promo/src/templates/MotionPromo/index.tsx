import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ExampleLabel } from "../../components/ExampleLabel";
import { Music } from "../../components/Music";
import { Watermark } from "../../components/Watermark";
import { useFontReady } from "../../theme/font";
import type { PromoProps } from "../../types";
import { Rebotunga } from "./Rebotunga";
import { Close } from "./Close";
import { BounceWipe, LightWipe, WaveWipe, ZipWipe } from "./kit";
import { Lumbrika } from "./Lumbrika";
import { Mochilunga } from "./Mochilunga";
import { Tazuro } from "./Tazuro";
import { CUTS, WIPE } from "./timing";

/** Vídeos de ejemplo con animación gráfica propia por producto. Los de clientes usan TikTokShopPromo. */
const FILMS = {
  lampara: { film: Lumbrika, wipe: LightWipe, wipeColor: "#ffffff", spin: 46 },
  taza: { film: Tazuro, wipe: WaveWipe, wipeColor: "#5A321C", spin: 40 },
  mochila: { film: Mochilunga, wipe: ZipWipe, wipeColor: "#F2A624", spin: 40 },
  zapatilla: { film: Rebotunga, wipe: BounceWipe, wipeColor: "#FF5B2E", spin: 40 },
} as const;
const COLORS = {
  lampara: { light: "#D3EAFF", ink: "#0A1738", accent: "#4DB2FF", cta: "#1467C4" },
  taza: { light: "#DCEBFA", ink: "#122E6B", accent: "#F5BC62", cta: "#1F4FB5" },
  mochila: { light: "#FBE8C4", ink: "#123F37", accent: "#F2A624", cta: "#A8452F" },
  zapatilla: { light: "#FFF0D6", ink: "#073B3A", accent: "#FF8A3D", cta: "#D93A17", accents: 0.07, burstBehind: true },
} as const;
const OTHERS = { lampara: [Tazuro, Mochilunga], taza: [Mochilunga, Lumbrika], mochila: [Lumbrika, Tazuro], zapatilla: [Tazuro, Lumbrika] } satisfies Record<keyof typeof FILMS, [React.FC<{ f: number }>, React.FC<{ f: number }>]>;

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
