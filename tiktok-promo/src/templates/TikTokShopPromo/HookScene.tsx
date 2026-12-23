import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DiscountBadge } from "../../components/DiscountBadge";
import { EXAMPLE_SPACE } from "../../components/ExampleLabel";
import { FitText } from "../../components/FitText";
import { OfferBackground } from "../../components/OfferBackground";
import { ProductShot } from "../../components/ProductShot";
import { ProductTag } from "../../components/ProductTag";
import { SchemeFlip } from "../../components/SchemeFlip";
import { CONTENT_WIDTH, SAFE } from "../../theme/layout";
import { openClose, pop, punch } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { HOOK, ZIP } from "./timing";

const BASE_PRODUCT = { size: 620, x: 540, y: 1068 };

export const HookScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const space = product.exampleLabel ? EXAMPLE_SPACE : 0;
  const PRODUCT = { ...BASE_PRODUCT, y: BASE_PRODUCT.y + space * 0.3 };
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
            openFrames={product.openFrames}
            open={openClose(frame, ZIP.hook, ZIP.length)}
            size={PRODUCT.size}
            style={{
              position: "absolute", left: PRODUCT.x - PRODUCT.size / 2, top: PRODUCT.y - PRODUCT.size / 2,
              transform: `scale(${shot}) rotate(${(1 - zoom) * -18}deg)`,
            }}
          />
          <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top + space, width: CONTENT_WIDTH, color: scheme.fg, transform: `scale(${settle})`, transformOrigin: "center top" }}>
            <FitText
              text={product.hookText}
              maxWidth={CONTENT_WIDTH - 56}
              maxHeight={480 - space}
              maxFontSize={145}
              maxLines={4}
              lineHeight={1.2}
              lineStyle={(i, total) =>
                i === total - 1
                  ? { background: scheme.pop, color: scheme.onPop, padding: "0.01em 0.24em 0.07em", borderRadius: 30, rotate: "-1.5deg", margin: "0.06em auto 0" }
                  : { margin: "0 auto" }
              }
            />
          </div>
          <div style={{ position: "absolute", left: 700, top: 1130 }}>
            {product.discountBadge ? <DiscountBadge text={product.discountBadge} scheme={scheme} size={270} at={HOOK.badge} /> : null}
          </div>
          <div style={{ position: "absolute", left: SAFE.left, bottom: SAFE.bottom, width: CONTENT_WIDTH, display: "flex", justifyContent: "center" }}>
            <ProductTag brand={product.brand} name={product.name} scheme={scheme} maxWidth={CONTENT_WIDTH} at={HOOK.tag} />
          </div>
        </AbsoluteFill>
      )}
    </SchemeFlip>
  );
};
