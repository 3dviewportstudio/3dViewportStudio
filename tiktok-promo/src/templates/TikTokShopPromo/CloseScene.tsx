import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CtaButton } from "../../components/CtaButton";
import { DiscountBadge } from "../../components/DiscountBadge";
import { DownArrows } from "../../components/DownArrows";
import { EXAMPLE_SPACE } from "../../components/ExampleLabel";
import { OfferBackground } from "../../components/OfferBackground";
import { PriceCard } from "../../components/PriceCard";
import { ProductShot } from "../../components/ProductShot";
import { SchemeFlip } from "../../components/SchemeFlip";
import { CONTENT_WIDTH, SAFE } from "../../theme/layout";
import { openClose, pop, punch } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { CLOSE, ZIP } from "./timing";

const BASE_PRODUCT = { size: 570, x: 540, y: 505 };

export const CloseScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PRODUCT = { ...BASE_PRODUCT, y: BASE_PRODUCT.y + (product.exampleLabel ? EXAMPLE_SPACE + 40 : 0) };
  const scale =
    0.5 + 0.5 * pop(frame, fps, 0) + punch(frame, CLOSE.price + 2) * 0.06 + pop(frame, fps, CLOSE.flip) * 0.08;
  return (
    <SchemeFlip theme={theme} at={CLOSE.flip}>
      {(scheme) => (
        <AbsoluteFill>
          <OfferBackground scheme={scheme} rays focus={PRODUCT} />
          <ProductShot
            imagePath={product.imagePath}
            openFrames={product.openFrames}
            open={openClose(frame, ZIP.close, ZIP.length)}
            size={PRODUCT.size}
            style={{
              position: "absolute", left: PRODUCT.x - PRODUCT.size / 2, top: PRODUCT.y - PRODUCT.size / 2,
              transform: `scale(${scale})`,
            }}
          />
          <div style={{ position: "absolute", left: 730, top: 215 }}>
            {product.discountBadge ? <DiscountBadge text={product.discountBadge} scheme={scheme} size={220} at={CLOSE.price + 4} /> : null}
          </div>
          <div
            style={{
              position: "absolute", left: SAFE.left, top: SAFE.top, bottom: SAFE.bottom, width: CONTENT_WIDTH,
              display: "flex", flexDirection: "column", justifyContent: "flex-end",
            }}
          >
            <PriceCard
              brand={product.brand} name={product.name} price={product.price} oldPrice={product.oldPrice}
              scheme={scheme} width={CONTENT_WIDTH} timing={{ ...CLOSE, pulse: CLOSE.flip }}
            />
            <div style={{ height: 160, marginTop: 26 }}>
              <CtaButton text={product.ctaText} scheme={scheme} width={CONTENT_WIDTH} height={160} at={CLOSE.cta} cart={!product.exampleLabel} />
            </div>
            {product.exampleLabel ? null : (
              <div style={{ height: 130, marginTop: 26, display: "flex", justifyContent: "center" }}>
                <DownArrows scheme={scheme} at={CLOSE.arrows} width={146} />
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}
    </SchemeFlip>
  );
};
