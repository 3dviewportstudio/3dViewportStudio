// Genera los dos archivos que build_app.py --motion incrusta en gestion.html (HTML único, sin CDN):
//   vendor.min.js  -> Motion (animate mini + stagger, inView, spring) minificado como global window.Motion
//   icons.json     -> SVG inline de los iconos lucide que usa la app
// Uso: cd motion && npm ci && npm run build
import { build } from "esbuild";
import { writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

await build({
  stdin: { contents: 'export { animate } from "motion/mini"; export { stagger, inView, spring } from "motion";', resolveDir: ".", loader: "js" },
  bundle: true, minify: true, format: "iife", globalName: "Motion", target: "es2019",
  legalComments: "none", outfile: "vendor.min.js",
  define: { "process.env.NODE_ENV": '"production"' },
});
const v = JSON.parse(readFileSync("node_modules/motion/package.json")).version;
const lv = JSON.parse(readFileSync("node_modules/lucide/package.json")).version;
writeFileSync("vendor.min.js", `/*! motion ${v} (MIT) · bundle mínimo: animate (mini, WAAPI), stagger, inView, spring */\n` + readFileSync("vendor.min.js", "utf8"));

const ICONS = ["house", "calendar-days", "users", "stethoscope", "settings", "chevron-left", "chevron-right", "plus", "search",
  "message-circle", "trash", "x", "check", "clock", "user-plus", "download", "upload", "server", "calendar-check", "user-x",
  "circle-check", "calendar-range", "sparkles", "hourglass", "file-spreadsheet", "rotate-ccw", "calendar", "phone", "bell-ring"];
const attr = o => Object.entries(o).map(([k, val]) => `${k}="${val}"`).join(" ");
const out = { _license: `lucide ${lv} (ISC)` };
for (const n of ICONS) {
  const node = (await import(pathToFileURL(`node_modules/lucide/dist/esm/icons/${n}.mjs`).href)).default;
  out[n] = node.map(([tag, a]) => `<${tag} ${attr(a)}/>`).join("");
}
writeFileSync("icons.json", JSON.stringify(out));
console.log("vendor.min.js", readFileSync("vendor.min.js").length, "bytes ·", ICONS.length, "iconos");
