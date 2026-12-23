import {Composition, Folder} from 'remotion';
import rawProducts from '../data/products.json';
import {FPS, HEIGHT, WIDTH} from './components/shared/video';
import {templates} from './templates';
import {productSchema, productsSchema} from './types';

const products = productsSchema.parse(rawProducts);
const [firstProduct] = products;

export const Root = () => {
  if (!firstProduct) {
    return null;
  }

  const format = {width: WIDTH, height: HEIGHT, fps: FPS, schema: productSchema};

  return (
    <>
      {templates.map(({id, component, durationInFrames}) => (
        <Composition
          key={id}
          id={id}
          component={component}
          durationInFrames={durationInFrames}
          defaultProps={firstProduct}
          {...format}
        />
      ))}
      {/* Vista previa en el Studio de cada producto del catálogo. */}
      {templates.map(({id, component, durationInFrames}) => (
        <Folder key={id} name={`${id}-catalogo`}>
          {products.map((product) => (
            <Composition
              key={product.id}
              id={`${id}-${product.id}`}
              component={component}
              durationInFrames={durationInFrames}
              defaultProps={product}
              {...format}
            />
          ))}
        </Folder>
      ))}
    </>
  );
};
