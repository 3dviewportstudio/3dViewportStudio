// Uso: node scripts/render.mjs [--demo] [--only=<id>] [--data=<archivo.json>]
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const demo = args.includes("--demo");
const only = args.find((a) => a.startsWith("--only="))?.slice("--only=".length);
const dataFile = args.find((a) => a.startsWith("--data="))?.slice("--data=".length) ?? "data/products.json";
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || null;

const REQUIRED = [
  "id", "hookText", "name", "brand", "price",
  "ctaText", "accentColor", "backgroundColor", "imagePath",
];

function validate(products) {
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error(`${dataFile} debe ser una lista con al menos un producto.`);
  }
  const ids = new Set();
  for (const [i, p] of products.entries()) {
    const where = `Producto ${p.id ?? i + 1}`;
    for (const key of REQUIRED) {
      if (typeof p[key] !== "string" || !p[key].trim()) {
        throw new Error(`${where}: falta el campo "${key}".`);
      }
    }
    if (Boolean(p.oldPrice?.trim()) !== Boolean(p.discountBadge?.trim())) {
      throw new Error(`${where}: "oldPrice" y "discountBadge" van juntos: pon los dos o ninguno.`);
    }
    if (!/^[a-z0-9_-]+$/i.test(p.id)) throw new Error(`${where}: "id" solo admite letras, números, - y _.`);
    if (p.motion && !["lampara", "taza", "mochila", "auriculares"].includes(p.motion)) {
      throw new Error(`${where}: "motion" solo admite lampara, taza, mochila o auriculares.`);
    }
    if (ids.has(p.id)) throw new Error(`${where}: "id" repetido.`);
    ids.add(p.id);
    for (const key of ["accentColor", "backgroundColor", ...(p.stageColor ? ["stageColor"] : [])]) {
      if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(p[key])) throw new Error(`${where}: "${key}" debe ser un color tipo #RRGGBB.`);
    }
    if (!Array.isArray(p.features) || p.features.length !== 3 || p.features.some((f) => typeof f !== "string" || !f.trim())) {
      throw new Error(`${where}: "features" debe tener exactamente 3 textos.`);
    }
    if (p.musicPath && !/^https?:\/\//.test(p.musicPath) && !existsSync(path.join(root, "public", p.musicPath))) {
      throw new Error(`${where}: no existe la música public/${p.musicPath}.`);
    }
    if (!/^https?:\/\//.test(p.imagePath) && !existsSync(path.join(root, "public", p.imagePath))) {
      throw new Error(`${where}: no existe la imagen public/${p.imagePath}.`);
    }
  }
}

const all = JSON.parse(await readFile(path.resolve(root, dataFile), "utf8"));
const products = only ? all.filter((p) => p.id === only) : all;
if (only && products.length === 0) throw new Error(`No hay ningún producto con id "${only}".`);
validate(products);

await mkdir(path.join(root, "out"), { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  publicDir: path.join(root, "public"),
});

for (const product of products) {
  const inputProps = { product, showWatermark: demo };
  const composition = await selectComposition({ serveUrl, id: product.motion ? "MotionPromo" : "TikTokShopPromo", inputProps, browserExecutable });
  const output = path.join(root, "out", `${product.id}${demo ? "-demo" : ""}.mp4`);
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    inputProps,
    outputLocation: output,
    browserExecutable,
    overwrite: true,
  });
  console.log(`OK ${path.relative(root, output)}`);
}
