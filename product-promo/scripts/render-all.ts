import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {z} from 'zod';
import {productsSchema, type Product} from '../src/types';

const DEFAULT_TEMPLATE = 'ProductPromo';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const readProducts = (): Product[] => {
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path.join(root, 'data/products.json'), 'utf8'));
  } catch (error) {
    return fail(`No se puede leer data/products.json: ${(error as Error).message}`);
  }
  const result = productsSchema.safeParse(json);
  return result.success
    ? result.data
    : fail(`data/products.json no es válido:\n${z.prettifyError(result.error)}`);
};

const main = async () => {
  const {values} = parseArgs({
    options: {id: {type: 'string'}, template: {type: 'string', default: DEFAULT_TEMPLATE}},
  });
  const all = readProducts();
  const products = values.id === undefined ? all : all.filter((p) => p.id === values.id);
  if (products.length === 0) {
    fail(`No existe el id "${values.id}". Ids válidos: ${all.map((p) => p.id).join(', ')}`);
  }

  const missing = products.filter((p) => !existsSync(path.join(root, 'public', p.imagePath)));
  if (missing.length > 0) {
    fail(missing.map((p) => `${p.id}: falta la imagen public/${p.imagePath}`).join('\n'));
  }

  const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || undefined;
  console.log('Empaquetando...');
  const serveUrl = await bundle({
    entryPoint: path.join(root, 'src/index.ts'),
    rootDir: root,
    publicDir: path.join(root, 'public'),
  });
  mkdirSync(path.join(root, 'out'), {recursive: true});

  const failed: string[] = [];
  for (const product of products) {
    const suffix = values.template === DEFAULT_TEMPLATE ? '' : `-${values.template}`;
    const file = `out/${product.id}${suffix}.mp4`;
    try {
      const composition = await selectComposition({
        serveUrl,
        id: values.template,
        inputProps: product,
        browserExecutable,
      });
      let shown = -1;
      await renderMedia({
        composition,
        serveUrl,
        inputProps: product,
        codec: 'h264',
        crf: 18,
        pixelFormat: 'yuv420p',
        // Sin esto sale en rango completo y algunas redes alteran los colores.
        colorSpace: 'bt709',
        outputLocation: path.join(root, file),
        browserExecutable,
        onProgress: ({progress}) => {
          const percent = Math.floor(progress * 100);
          if (percent === shown) return;
          shown = percent;
          if (process.stdout.isTTY) process.stdout.write(`\r${product.id}: ${percent}%`);
        },
      });
      process.stdout.write(`${process.stdout.isTTY ? '\r' : ''}${product.id}: OK -> ${file}\n`);
    } catch (error) {
      failed.push(product.id);
      process.stdout.write('\n');
      console.error(`${product.id}: ERROR ${(error as Error).message}`);
    }
  }

  console.log(`${products.length - failed.length}/${products.length} vídeos generados.`);
  if (failed.length > 0) fail(`Fallaron: ${failed.join(', ')}`);
  process.exit(0);
};

main().catch((error: unknown) => fail(error instanceof Error ? error.message : String(error)));
