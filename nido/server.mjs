import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

const MAX_BODY = 2_000_000;
const MAX_MESSAGES = 200;
const MAX_ROOMS = 500;
const MAX_DELAY = 7 * 24 * 3600 * 1000;

// Only these files are served: no path from the request ever reaches the disk.
const FONTS = new Set(["/fonts/gabarito.woff2", "/fonts/atkinson.woff2"]);

const hash = (v) => createHash("sha256").update(v).digest("hex");
const isText = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;

export function createApp() {
  const rooms = new Map();

  function getRoom(id) {
    let room = rooms.get(id);
    if (!room) {
      if (rooms.size >= MAX_ROOMS) return null;
      room = { messages: new Map(), pending: new Set(), clients: new Set() };
      rooms.set(id, room);
    }
    return room;
  }

  const send = (res, event) => res.write(`data: ${JSON.stringify(event)}\n\n`);
  const broadcast = (room, event) => room.clients.forEach((res) => send(res, event));
  const view = ({ owner, timers, ...message }) => message;

  function remove(room, id) {
    const message = room.messages.get(id);
    if (!message) return;
    message.timers.forEach(clearTimeout);
    room.messages.delete(id);
    broadcast(room, { type: "del", id });
  }

  function publish(room, message, ttl) {
    message.time = Date.now();
    if (ttl) {
      message.expires = message.time + ttl * 1000;
      message.timers.push(setTimeout(remove, ttl * 1000, room, message.id).unref());
    }
    room.messages.set(message.id, message);
    if (room.messages.size > MAX_MESSAGES) remove(room, room.messages.keys().next().value);
    broadcast(room, { type: "msg", message: view(message) });
  }

  const actions = {
    msg(room, { data, token, ttl = 0, delay = 0 }) {
      if (!isText(data, MAX_BODY)) return 400;
      if (!Number.isInteger(ttl) || ttl < 0 || ttl > 86400) return 400;
      if (!Number.isInteger(delay) || delay < 0 || delay > MAX_DELAY) return 400;
      const message = { id: randomUUID(), data, owner: hash(token), reactions: {}, timers: [] };
      if (!delay) return publish(room, message, ttl), 200;
      if (room.pending.size >= 50) return 429;
      const timer = setTimeout(() => {
        room.pending.delete(timer);
        publish(room, message, ttl);
      }, delay).unref();
      room.pending.add(timer);
      return 200;
    },
    edit(room, { id, data, token }) {
      const message = room.messages.get(id);
      if (!message) return 404;
      if (message.owner !== hash(token)) return 403;
      if (!isText(data, MAX_BODY)) return 400;
      message.data = data;
      message.edited = true;
      broadcast(room, { type: "msg", message: view(message) });
      return 200;
    },
    del(room, { id, token }) {
      const message = room.messages.get(id);
      if (!message) return 404;
      if (message.owner !== hash(token)) return 403;
      remove(room, id);
      return 200;
    },
    react(room, { id, data, token }) {
      const message = room.messages.get(id);
      if (!message) return 404;
      const who = hash(token).slice(0, 16);
      if (data === null) delete message.reactions[who];
      else if (!isText(data, 500)) return 400;
      else if (!(who in message.reactions) && Object.keys(message.reactions).length >= 100) return 429;
      else message.reactions[who] = data;
      broadcast(room, { type: "msg", message: view(message) });
      return 200;
    },
    typing(room, { data }) {
      if (!isText(data, 500)) return 400;
      broadcast(room, { type: "typing", data });
      return 200;
    },
  };

  async function readBody(req) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY + 1000) return null;
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString();
  }

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x");
      const match = url.pathname.match(/^\/api\/([\w-]{16,64})(\/events)?$/);

      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-security-policy":
            "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:",
          "referrer-policy": "no-referrer",
        });
        return res.end(await readFile(new URL("./public/index.html", import.meta.url)));
      }
      if (req.method === "GET" && FONTS.has(url.pathname)) {
        const font = await readFile(new URL(`./public${url.pathname}`, import.meta.url));
        res.writeHead(200, { "content-type": "font/woff2", "cache-control": "public, max-age=604800" });
        return res.end(font);
      }
      if (!match) return res.writeHead(404).end();

      const room = getRoom(match[1]);
      if (!room) return res.writeHead(503).end();

      if (req.method === "GET" && match[2]) {
        res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
        room.clients.add(res);
        send(res, { type: "all", messages: [...room.messages.values()].map(view) });
        broadcast(room, { type: "online", count: room.clients.size });
        return req.on("close", () => {
          room.clients.delete(res);
          broadcast(room, { type: "online", count: room.clients.size });
          if (!room.clients.size && !room.messages.size && !room.pending.size) rooms.delete(match[1]);
        });
      }

      // Only JSON: a cross-site form cannot post it without a CORS preflight.
      if (req.method !== "POST" || req.headers["content-type"] !== "application/json") {
        return res.writeHead(405).end();
      }
      const text = await readBody(req);
      if (text === null) return res.writeHead(413).end();
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return res.writeHead(400).end();
      }
      const action = Object.hasOwn(actions, body?.type) ? actions[body.type] : null;
      if (!action || !isText(body.token, 100)) return res.writeHead(400).end();
      res.writeHead(action(room, body)).end();
    } catch (error) {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  });

  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`Nido en http://localhost:${port}`));
}
