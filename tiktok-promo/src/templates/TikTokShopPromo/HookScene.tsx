import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DiscountBadge } from "../../components/DiscountBadge";
import { FitText } from "../../components/FitText";
import { OfferBackground } from "../../components/OfferBackground";
import { ProductShot } from "../../components/ProductShot";
import { ProductTag } from "../../components/ProductTag";
import { SchemeFlip } from "../../components/SchemeFlip";
import { CONTENT_WIDTH, SAFE } from "../../theme/layout";
import { pop, punch } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { HOOK } from "./timing";

const PRODUCT = { size: 620, x: 520, y: 1000 };

export const HookScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Empieza 3 fotogramas "antes" para que la portada (fotograma 0) ya enseñe el producto.
  const zoom = 0.55 + 0.45 * pop(frame, fps, -3);
  const shot = zoom + punch(frame, HOOK.badge + 2, 10) * 0.05 + pop(frame, fps, HOOK.flip) * 0.06 + frame * 0.0006;
  const settle = 1 + 0.07 * (1 - pop(frame, fps, 0));
  return (
    <SchemeFlip theme={theme} at={HOOK.flip}>
      {(scheme) => (
        <AbsoluteFill>
          <OfferBackground scheme={scheme} marquee={product.discountBadge} focus={PRODUCT} />
          <ProductShot
            imagePath={product.imagePath}
            size={PRODUCT.size}
            style={{
              position: "absolute", left: PRODUCT.x - PRODUCT.size / 2, top: PRODUCT.y - PRODUCT.size / 2,
              transform: `scale(${shot}) rotate(${(1 - zoom) * -18}deg)`,
            }}
          />
          <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, color: scheme.fg, transform: `scale(${settle})`, transformOrigin: "left top" }}>
            <FitText
              text={product.hookText}
              maxWidth={CONTENT_WIDTH - 56}
              maxHeight={480}
              maxFontSize={168}
              maxLines={4}
              lineHeight={1.14}
              lineStyle={(i, total) =>
                i === total - 1
                  ? { background: scheme.pop, color: scheme.onPop, padding: "0 28px", borderRadius: 28, rotate: "-1.5deg", marginTop: "0.08em" }
                  : {}
              }
            />
          </div>
          <div style={{ position: "absolute", left: 670, top: 1040 }}>
            <DiscountBadge text={product.discountBadge} scheme={scheme} size={270} at={HOOK.badge} />
          </div>
          <div style={{ position: "absolute", left: SAFE.left, bottom: SAFE.bottom }}>
            <ProductTag brand={product.brand} name={product.name} scheme={scheme} maxWidth={CONTENT_WIDTH} at={HOOK.tag} />
          </div>
        </AbsoluteFill>
      )}
    </SchemeFlip>
  );
};
