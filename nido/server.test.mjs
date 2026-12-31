import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "./server.mjs";

test("publica, solo el autor edita o borra, y los efímeros desaparecen", async (t) => {
  const server = createApp().listen(0);
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const base = `http://localhost:${server.address().port}/api/sala-de-prueba-0001`;
  const post = async (body) =>
    (await fetch(base, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }))
      .status;

  const reader = (await fetch(`${base}/events`)).body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  async function next(type) {
    for (;;) {
      const end = buffer.indexOf("\n\n");
      if (end < 0) {
        buffer += (await reader.read()).value;
        continue;
      }
      const event = JSON.parse(buffer.slice(6, end));
      buffer = buffer.slice(end + 2);
      if (event.type === type) return event;
    }
  }

  await next("all");
  assert.equal(await post({ type: "msg", data: "cifrado", token: "ana" }), 200);
  const { message } = await next("msg");
  assert.equal(message.data, "cifrado");
  assert.equal(message.owner, undefined);

  assert.equal(await post({ type: "edit", id: message.id, data: "x", token: "eva" }), 403);
  assert.equal(await post({ type: "del", id: message.id, token: "eva" }), 403);
  assert.equal(await post({ type: "del", id: message.id, token: "ana" }), 200);
  assert.equal((await next("del")).id, message.id);

  assert.equal(await post({ type: "msg", data: "efímero", token: "ana", ttl: 1 }), 200);
  const temp = (await next("msg")).message;
  assert.equal((await next("del")).id, temp.id);

  assert.equal(await post({ type: "constructor", token: "ana" }), 400);
  assert.equal(await post({ type: "msg", data: "x", token: "ana", delay: -1 }), 400);
});

test("sirve la página y las fuentes, y nada más del disco", async (t) => {
  const server = createApp().listen(0);
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const base = `http://localhost:${server.address().port}`;
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
  const fonts = [...(await page.text()).matchAll(/url\((\/fonts\/[^)]+)\)/g)].map((m) => m[1]);
  assert.equal(fonts.length, 2);
  for (const path of fonts) {
    const font = await fetch(base + path);
    assert.equal(font.status, 200);
    assert.equal(font.headers.get("content-type"), "font/woff2");
    await font.arrayBuffer();
  }
  assert.equal((await fetch(`${base}/fonts/OFL-gabarito.txt`)).status, 404);
  assert.equal((await fetch(`${base}/fonts/..%2f..%2fserver.mjs`)).status, 404);
});
