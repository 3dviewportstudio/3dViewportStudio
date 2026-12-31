// Dos navegadores en la misma sala. Necesita Playwright instalado: npm run e2e [carpeta de capturas]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { createApp } from "./server.mjs";

const { chromium, devices } = createRequire(import.meta.url)("playwright");
const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });

const server = createApp().listen(0);
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const problems = [];
const sent = [];

async function join(url, name, options) {
  const context = await browser.newContext({ locale: "es-ES", permissions: ["clipboard-read", "clipboard-write"], ...options });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("dialog", (d) => { problems.push("ventana nativa: " + d.message()); d.dismiss(); });
  page.on("request", (r) => sent.push(r.url() + (r.postData() || "")));
  await page.goto(url);
  await page.fill("#name", name);
  await shot(page, `bienvenida-${name}`);
  await page.click("#welcome button");
  return page;
}
async function shot(page, label) {
  if (!shots) return;
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${shots}/${label}-${colorScheme === "light" ? "claro" : "oscuro"}.png` });
  }
  await page.emulateMedia({ colorScheme: "light" });
}
const write = async (page, text) => { await page.fill("#input", text); await page.press("#input", "Enter"); };
const msg = (page, text) => page.locator(".msg", { hasText: text });
const see = (page, text) => msg(page, text).first().waitFor({ timeout: 5000 });
const gone = (page, text, timeout = 5000) => msg(page, text).first().waitFor({ state: "detached", timeout });
const pick = async (page, group, value) => { await page.click("#options"); await page.check(`input[name=${group}][value="${value}"]`); };

try {
  const ana = await join(base, "Ana", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await ana.getByText("Falta alguien en el nido").waitFor();
  await shot(ana, "vacia-escritorio");
  await ana.click("#rail .invite");
  const link = await ana.evaluate(() => navigator.clipboard.readText());
  assert.equal(link, ana.url());
  const { hash } = new URL(link), secret = new URLSearchParams(hash.slice(1)).get("k");

  const luis = await join(link, "Luis", { ...devices["iPhone 13"], defaultBrowserType: undefined, viewport: { width: 390, height: 844 } });
  await luis.getByText("Ya sois 2 en el nido").waitFor();
  await shot(luis, "vacia-movil");

  // Enviar, agrupar y separar por días.
  await write(ana, "¡Hola, Luis! Ya tengo las llaves de la casa del pueblo.");
  await see(luis, "las llaves");
  await write(ana, "¿Subimos el sábado por la mañana? Hay que airearla y ver cómo está el tejado.");
  await see(luis, "Subimos");
  assert.equal(await luis.locator(".who").count(), 1);
  assert.equal(await luis.locator("#list .ball").count(), 1);
  assert.equal(await luis.locator(".day").innerText(), "Hoy");

  // Responder y reaccionar tocando el mensaje.
  const target = msg(luis, "Subimos").first();
  assert.equal(await target.locator(".tools").isVisible(), false);
  await target.locator(".bubble").tap();
  assert.equal(await target.locator(".tools").isVisible(), true);
  await shot(luis, "acciones-movil");
  await target.locator(".reply").tap();
  await luis.getByText("Respondiendo a").waitFor();
  await write(luis, "Perfecto. Llevo yo las herramientas y el desayuno 🥐");
  await see(ana, "herramientas");
  assert.match(await msg(ana, "herramientas").locator(".quote").innerText(), /Ana: ¿Subimos/);
  await msg(ana, "herramientas").hover();
  assert.equal(await msg(ana, "herramientas").locator(".tools").isVisible(), true);
  await msg(ana, "herramientas").locator('[data-act="r❤️"]').click();
  await luis.locator(".reactions", { hasText: "❤️ 1" }).waitFor();
  await luis.locator(".reactions button").tap();
  await ana.locator(".reactions", { hasText: "❤️ 2" }).waitFor();
  await luis.locator(".reactions button").tap();
  await ana.locator(".reactions", { hasText: "❤️ 1" }).waitFor();

  // El teclado llega a las acciones, y Luis no puede editar lo de Ana.
  assert.equal(await target.locator(".edit").count(), 0);
  await write(ana, "Quedamos a las nueve en la plasa");
  await Promise.all([see(luis, "plasa"), see(ana, "plasa")]);
  await ana.focus('.msg[tabindex="0"]');
  await ana.keyboard.press("ArrowUp");
  await ana.keyboard.press("ArrowDown");
  for (let i = 0; i < 5; i++) await ana.keyboard.press("Tab");
  assert.equal(await ana.evaluate(() => document.activeElement.dataset.act), "edit");
  await ana.keyboard.press("Enter");
  assert.equal(await ana.inputValue("#input"), "Quedamos a las nueve en la plasa");
  await write(ana, "Quedamos a las nueve en la plaza");
  await see(luis, "plaza");
  assert.match(await msg(luis, "plaza").innerText(), /editado/);
  await gone(luis, "plasa");

  // Borrar, con cancelación previa. Nada se interpreta como HTML.
  await write(luis, "<img src=x onerror=alert(1)><b>borrador</b>");
  await see(ana, "<b>borrador</b>");
  const erase = async (label) => {
    await msg(luis, "borrador").locator(".bubble").tap();
    await msg(luis, "borrador").locator(".del").tap();
    await luis.getByText("¿Borrar este mensaje?").waitFor();
    if (label === "Borrar") await shot(luis, "borrar-movil");
    await luis.locator("#ask").getByRole("button", { name: label }).tap();
  };
  await erase("Cancelar");
  await see(ana, "borrador");
  await erase("Borrar");
  await gone(ana, "borrador");

  // Foto.
  const jpeg = await ana.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 760;
    const x = c.getContext("2d"), sky = x.createLinearGradient(0, 0, 0, 760);
    sky.addColorStop(0, "#f3b98a"); sky.addColorStop(1, "#7aa7bd"); x.fillStyle = sky; x.fillRect(0, 0, 1200, 760);
    x.fillStyle = "#46627a"; x.beginPath(); x.moveTo(0, 520); x.lineTo(320, 260); x.lineTo(620, 500); x.lineTo(900, 300); x.lineTo(1200, 540); x.lineTo(1200, 760); x.lineTo(0, 760); x.fill();
    x.fillStyle = "#e9dfcf"; x.fillRect(470, 470, 280, 180); x.fillStyle = "#a4523a"; x.beginPath(); x.moveTo(440, 480); x.lineTo(610, 360); x.lineTo(780, 480); x.fill();
    x.fillStyle = "#3b2f2a"; x.fillRect(580, 550, 60, 100); x.fillStyle = "#4d6b45"; x.fillRect(0, 645, 1200, 115);
    return c.toDataURL("image/png").split(",")[1];
  });
  await luis.setInputFiles("#file", { name: "casa.png", mimeType: "image/png", buffer: Buffer.from(jpeg, "base64") });
  await luis.getByText("Foto lista para enviar").waitFor();
  await write(luis, "Así estaba en otoño");
  await ana.locator(".bubble img").waitFor();
  assert.ok(await ana.locator(".bubble img").evaluate((i) => i.decode().then(() => i.naturalWidth === 1200)));

  // Autodestrucción y envío programado.
  await pick(ana, "delay", 60000);
  await shot(ana, "opciones-escritorio");
  await write(ana, "Recuerda coger la linterna");
  await ana.getByText("Programado: saldrá a las").waitFor();
  const scheduled = Date.now();
  assert.equal(await ana.locator("#chips button").count(), 0);
  await pick(luis, "ttl", 30);
  await shot(luis, "opciones-movil");
  await write(luis, "El código de la verja es 4071");
  await see(ana, "4071");
  assert.match(await msg(ana, "4071").locator(".left").innerText(), /\d+ s/);
  assert.equal(await luis.locator("#chips button").count(), 1, "la autodestrucción sigue activa y a la vista");
  await luis.locator("#chips button").tap();
  assert.equal(await msg(luis, "linterna").count(), 0);

  // Escribiendo, cuadro que crece y conversación completa.
  await ana.fill("#input", "Una línea\notra\ny otra más");
  assert.ok((await ana.locator("#input").boundingBox()).height > 60);
  await luis.getByText("Ana escribe…").waitFor();
  await ana.fill("#input", "");
  await msg(ana, "plaza").hover();
  await shot(ana, "chat-escritorio");
  await shot(luis, "chat-movil");

  // Búsqueda.
  await ana.fill("#search", "desayuno");
  assert.equal(await ana.locator(".msg").count(), 1);
  await ana.fill("#search", "zzz");
  await ana.getByText("Ningún mensaje coincide").waitFor();
  await ana.press("#search", "Escape");
  assert.ok((await ana.locator(".msg").count()) > 4);
  await luis.tap("#find");
  await luis.fill("#search", "llaves");
  assert.equal(await luis.locator(".msg").count(), 1);
  await luis.tap("#unfind");

  // Errores con aviso propio.
  await luis.setInputFiles("#file", { name: "roto.png", mimeType: "image/png", buffer: Buffer.from("no") });
  await luis.getByText("No se puede abrir esa imagen").waitFor();
  await shot(luis, "error-movil");

  for (const page of [ana, luis]) assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sin desplazamiento lateral");

  await gone(ana, "4071", 35000);
  await gone(luis, "4071");
  await msg(luis, "linterna").waitFor({ timeout: 65000 });
  assert.ok(Date.now() - scheduled > 50000);

  assert.ok(!sent.some((r) => r.includes(secret) || r.includes("linterna")), "ni la clave ni el texto salen del navegador");
  assert.ok(sent.every((r) => r.startsWith(base) || r.startsWith("data:")), "sin recursos externos");
  assert.deepEqual(problems, []);
  console.log("Todo correcto");
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
