import { Composition, Folder } from "remotion";
import { products } from "./products";
import { TikTokShopPromo } from "./templates/TikTokShopPromo";
import { VIDEO } from "./templates/TikTokShopPromo/timing";

const firstProduct = products[0];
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
