// Genera la base musical original (15 s, 120 BPM) con los golpes en los cambios de escena.
// Uso: node scripts/make-music.mjs  (necesita ffmpeg)
import { spawnSync } from "node:child_process";

const SR = 44100, LEN = 15, N = SR * LEN, BEAT = 0.5;
const L = new Float32Array(N), R = new Float32Array(N);
const duck = new Float32Array(N).fill(1);
let seed = 7;
const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 31) - 1;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const TAU = Math.PI * 2;

function add(t0, dur, fn, { gain = 1, pan = 0, ducked = false } = {}) {
  const s = Math.round(t0 * SR);
  for (let i = 0; i < dur * SR && s + i < N; i++) {
    if (s + i < 0) continue;
    const v = fn(i / SR) * gain * (ducked ? duck[s + i] : 1);
    L[s + i] += v * (1 - Math.max(0, pan));
    R[s + i] += v * (1 + Math.min(0, pan));
  }
}
const kick = (t) => add(t, 0.35, (x) => Math.sin(TAU * (48 * x + 5 * (1 - Math.exp(-x * 32)))) * Math.exp(-x * 9), { gain: 0.55 });
const clap = (t, up = 1) => { let p = 0; add(t, 0.22, (x) => { const n = noise(); const v = n - p; p = n; return v * (Math.exp(-x * 24) + (x < 0.025 ? Math.exp(-(x % 0.01) * 300) : 0)); }, { gain: 0.2 * up }); };
const hat = (t, open) => { let p = 0; add(t, open ? 0.16 : 0.05, (x) => { const n = noise(); const v = n - p; p = n; return v * Math.exp(-x * (open ? 22 : 90)); }, { gain: 0.09, pan: 0.25 }); };
const bass = (t, m, d) => add(t, d, (x) => Math.tanh(1.8 * (Math.sin(TAU * hz(m) * x) + 0.8 * Math.sin(TAU * 2 * hz(m) * x))) * Math.min(1, x * 200, (d - x) * 60), { gain: 0.17, ducked: true });
const pluck = (t, m, pan, up = 1) => add(t, 0.45, (x) => { let v = 0; for (let k = 1; k < 7; k++) v += (Math.sin(TAU * hz(m) * k * x) / k) * Math.exp(-x * (5 + k * 4)); return v * Math.min(1, x * 400); }, { gain: 0.26 * up, pan, ducked: true });
const pad = (t, m, d, pan) => add(t, d, (x) => { let v = 0; for (const det of [0.996, 1.004]) for (let k = 1; k < 6; k++) v += Math.sin(TAU * hz(m) * det * k * x) / (k * k); return v * Math.min(1, x * 12, (d - x) * 12); }, { gain: 0.08, pan, ducked: true });
const whoosh = (end, d) => { let lp = 0; add(end - d, d, (x) => { const k = x / d; lp += (noise() - lp) * (0.03 + 0.5 * k * k); return lp * k * k; }, { gain: 0.4 }); };
const impact = (t) => { let lp = 0; add(t, 0.9, (x) => { lp += (noise() - lp) * 0.25 * Math.exp(-x * 5); return Math.sin(TAU * 42 * x) * Math.exp(-x * 5) * 0.7 + lp * Math.exp(-x * 6); }, { gain: 0.45 }); };
const ding = (t) => [89, 93].forEach((m, i) => add(t + i * 0.08, 0.9, (x) => (Math.sin(TAU * hz(m) * x) + 0.3 * Math.sin(TAU * 2.76 * hz(m) * x)) * Math.exp(-x * 6), { gain: 0.14 }));

const kicks = [];
for (let b = 0; b < 29; b++) {
  const t = b * BEAT;
  if (t >= 2.5 && t < 3) continue; // hueco antes de la entrada
  if (t >= 9.5 && t < 10) continue;
  kicks.push(t);
}
for (const t of kicks) for (let i = 0; i < 0.28 * SR; i++) duck[Math.round(t * SR) + i] = Math.min(1, 0.25 + i / (0.28 * SR));
kicks.forEach(kick);

const CHORDS = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]];
// Cierra en Do para que el final suene resuelto.
const ORDER = [0, 1, 2, 3, 0, 1, 3, 2];
const ARP = [0, 2, 1, 2, 0, 1, 2, 1];
for (let bar = 0; bar < 8; bar++) {
  const [root, ...tones] = CHORDS[ORDER[bar]];
  const t = bar * 2, last = bar === 7;
  tones.forEach((m, i) => pad(t, m, last ? 1 : 2, (i - 1) * 0.5));
  for (let e = 0; e < 8; e++) {
    const x = t + e * 0.25;
    if (x >= 14.5) break;
    const up = x >= 10 ? 1.25 : 1; // sube con la escena del precio
    if (x >= 3) bass(x, root - (e % 2 ? 0 : 12), 0.22);
    pluck(x, tones[ARP[e]] + 12 + (x >= 10 && e % 4 === 3 ? 12 : 0), e % 2 ? 0.4 : -0.4, up);
    if (x >= 1.5) hat(x, e % 2 === 1);
    if (x >= 3 && e % 4 === 2) clap(x, up);
  }
}
for (const t of [1.5, 3, 10, 13]) { whoosh(t, 0.45); impact(t); }
ding(10.87);

const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (0.35 * SR));
  pcm.writeInt16LE(Math.round(Math.tanh(L[i] * 1.1) * fade * 30000), i * 4);
  pcm.writeInt16LE(Math.round(Math.tanh(R[i] * 1.1) * fade * 30000), i * 4 + 2);
}
const out = new URL("../public/audio/base-oferta.mp3", import.meta.url).pathname;
const input = ["-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", "-"];
const TARGET = "loudnorm=I=-14:TP=-1.5:LRA=7";
function ffmpeg(args) {
  const r = spawnSync("ffmpeg", args, { input: pcm, encoding: "utf8" });
  if (r.error || r.status !== 0) throw r.error ?? new Error(`ffmpeg ha fallado.\n${r.stderr}`);
  return r.stderr;
}
// Dos pasadas: se mide primero y se aplica un ajuste fijo, que respeta la subida del final.
const log = ffmpeg(["-hide_banner", ...input, "-af", `${TARGET}:print_format=json`, "-f", "null", "-"]);
const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
const measured = `measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
ffmpeg(["-y", "-v", "error", ...input, "-af", `${TARGET}:${measured}`, "-ar", String(SR), "-b:a", "192k", out]);
console.log("OK public/audio/base-oferta.mp3");
