import { useCurrentFrame, useVideoConfig } from "remotion";
import { DiscountBadge } from "../../components/DiscountBadge";
import { Headline } from "../../components/Headline";
import { ProductShot } from "../../components/ProductShot";
import { Podium, Studio } from "../../components/Studio";
import { HEADLINE_TOP } from "../../theme/layout";
import { openClose, pop, SMOOTH } from "../../theme/motion";
import type { Theme } from "../../theme/scheme";
import type { Product } from "../../types";
import { HOOK, ZIP } from "./timing";

const HEADLINE = 420;
const PODIUM = 1530;
const SIZE = 900;

export const HookScene: React.FC<{ product: Product; theme: Theme }> = ({ product, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scheme = theme.base;
  const lamp = product.effect === "luz";
  // Empieza "antes" para que la portada (fotograma 0) ya enseñe el producto casi en su sitio.
  const enter = pop(frame, fps, -5, SMOOTH);
  const light = lamp ? 0.4 + 0.6 * pop(frame, fps, HOOK.light, SMOOTH) : 0;
  const scale = 0.9 + 0.1 * enter + frame * 0.0007;
  return (
    <Studio scheme={scheme} disc={lamp ? undefined : theme.flip.bg} focus={{ x: 540, y: 1140 }} radius={425 + frame * 0.25} light={light}>
      <Podium scheme={scheme} top={PODIUM} width={980} light={light * 0.8} />
      <ProductShot
        product={product} size={SIZE} grounded
        open={openClose(frame, ZIP.hook, ZIP.length)}
        brightness={lamp ? 0.82 + light * 0.24 : 1}
        style={{ left: 540 - SIZE / 2, top: PODIUM + 22 - SIZE, transform: `scale(${scale})`, transformOrigin: "50% 98%" }}
      />
      <Headline text={product.hookText} colors={[scheme.fg, scheme.pop]} maxHeight={HEADLINE} at={-9} />
      {product.discountBadge ? (
        <div style={{ position: "absolute", left: 700, top: HEADLINE_TOP + HEADLINE + 20 }}>
          <DiscountBadge text={product.discountBadge} scheme={scheme} size={250} at={HOOK.badge} />
        </div>
      ) : null}
    </Studio>
  );
};
