import { Composition, Folder } from "remotion";
import ejemplos from "../data/ejemplos.json";
import { products } from "./products";
import { MotionPromo } from "./templates/MotionPromo";
import { TikTokShopPromo } from "./templates/TikTokShopPromo";
import { VIDEO } from "./templates/TikTokShopPromo/timing";
import type { Product } from "./types";

const firstProduct = products[0];
const examples = ejemplos as Product[];
const firstExample = examples[0];
if (!firstExample) throw new Error("data/ejemplos.json está vacío.");
if (!firstProduct) throw new Error("data/products.json está vacío.");

// Los ids de composición de Remotion no admiten "_".
const safeId = (id: string) => id.replace(/_/g, "-");

export const Root: React.FC = () => (
  <>
    <Composition
      id="TikTokShopPromo"
      component={TikTokShopPromo}
      {...VIDEO}
      defaultProps={{ product: firstProduct, showWatermark: false }}
    />
    <Composition id="MotionPromo" component={MotionPromo} {...VIDEO} defaultProps={{ product: firstExample, showWatermark: false }} />
    <Folder name="Ejemplos">
      {examples.map((product) => (
        <Composition key={product.id} id={`Motion-${safeId(product.id)}`} component={MotionPromo} {...VIDEO} defaultProps={{ product, showWatermark: false }} />
      ))}
    </Folder>
    <Folder name="Productos">
      {products.map((product) => (
        <Composition
          key={product.id}
          id={`Final-${safeId(product.id)}`}
          component={TikTokShopPromo}
          {...VIDEO}
          defaultProps={{ product, showWatermark: false }}
        />
      ))}
    </Folder>
    <Folder name="Demos">
      {products.map((product) => (
        <Composition
          key={product.id}
          id={`Demo-${safeId(product.id)}`}
          component={TikTokShopPromo}
          {...VIDEO}
          defaultProps={{ product, showWatermark: true }}
        />
      ))}
    </Folder>
  </>
);
