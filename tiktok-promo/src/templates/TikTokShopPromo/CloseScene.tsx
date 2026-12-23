import { useCurrentFrame, useVideoConfig } from "remotion";
import { CtaButton } from "../../components/CtaButton";
import { DiscountBadge } from "../../components/DiscountBadge";
import { DownArrows } from "../../components/DownArrows";
import { FitText } from "../../components/FitText";
import { ProductShot } from "../../components/ProductShot";
import { Podium, Studio } from "../../components/Studio";
import { displayFamily } from "../../theme/font";
import { CONTENT_WIDTH, HEADLINE_TOP, SAFE } from "../../theme/layout";
import { openClose, pop, punch, SMOOTH, tween } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { CLOSE, ZIP } from "./timing";

const PODIUM = 1245;
const SIZE = 690;
const CENTERED = () => ({ margin: "0 auto" });

export const CloseScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scheme = theme.base;
  const lamp = product.effect === "luz";
  const price = pop(frame, fps, CLOSE.price);
  const scale = 0.92 + 0.08 * pop(frame, fps, 2, SMOOTH) + punch(frame, CLOSE.price + 2) * 0.03;
  return (
    <Studio scheme={scheme} disc={lamp ? undefined : theme.flip.bg} focus={{ x: 540, y: 975 }} radius={385 + frame * 0.1} light={lamp ? 0.9 : 0}>
      <Podium scheme={scheme} top={PODIUM} width={1000} light={lamp ? 0.7 : 0} />
      <ProductShot
        product={product} size={SIZE} grounded
        open={openClose(frame, ZIP.close, ZIP.length)}
        style={{ left: 540 - SIZE / 2, top: PODIUM + 18 - SIZE, transform: `scale(${scale})`, transformOrigin: "50% 98%" }}
      />
      <div style={{ position: "absolute", left: SAFE.left, top: HEADLINE_TOP, width: CONTENT_WIDTH, color: scheme.fg, textAlign: "center" }}>
        <FitText
          text={product.name.includes(product.brand) ? product.name : `${product.brand} · ${product.name}`}
          maxWidth={CONTENT_WIDTH} maxHeight={56} maxFontSize={44} weight={700} letterSpacing={-0.01} lineStyle={CENTERED}
        />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
          {product.oldPrice ? (
            <div style={{ position: "relative", opacity: 0.75 }}>
              <FitText text={product.oldPrice} family={displayFamily} weight={900} maxWidth={300} maxHeight={130} maxFontSize={120} />
              <div style={{ position: "absolute", left: -8, right: -8, top: "50%", height: 11, borderRadius: 6, background: "#FF3B4E", transform: `rotate(-4deg) scaleX(${tween(frame, CLOSE.strike, 7)})`, transformOrigin: "left center" }} />
            </div>
          ) : null}
          <div style={{ transform: `scale(${1.25 - 0.25 * price})`, opacity: frame < CLOSE.price ? 0 : Math.min(1, (frame - CLOSE.price + 1) / 3) }}>
            <FitText text={product.price} family={displayFamily} weight={900} letterSpacing={-0.012} lineHeight={0.95} maxWidth={product.oldPrice ? 500 : CONTENT_WIDTH} maxHeight={240} maxFontSize={250} style={{ color: scheme.pop }} />
          </div>
        </div>
      </div>
      {product.discountBadge ? (
        <div style={{ position: "absolute", left: 740, top: 620 }}>
          <DiscountBadge text={product.discountBadge} scheme={scheme} size={220} at={CLOSE.price + 4} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: SAFE.left, top: PODIUM + 106, width: CONTENT_WIDTH }}>
        <CtaButton text={product.ctaText} scheme={scheme} width={CONTENT_WIDTH} height={204} at={CLOSE.cta} cart={!product.exampleLabel} />
      </div>
      {product.exampleLabel ? null : (
        <div style={{ position: "absolute", left: 0, right: 0, top: PODIUM + 330, display: "flex", justifyContent: "center" }}>
          <DownArrows scheme={scheme} at={CLOSE.arrows} width={110} />
        </div>
      )}
    </Studio>
  );
};
