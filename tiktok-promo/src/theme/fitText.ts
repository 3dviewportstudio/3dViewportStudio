import { fontFamily } from "./font";

type FitOptions = {
  text: string;
  maxWidth: number;
  maxHeight: number;
  maxFontSize: number;
  maxLines: number;
  weight: 700 | 800 | 900;
  family?: string;
  lineHeight: number;
  letterSpacing: number;
};

let context: CanvasRenderingContext2D | null = null;

const widthAt100 = (text: string, weight: number, letterSpacing: number, family: string) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("No se pudo medir el texto.");
  context.font = `${weight} 100px ${family}`;
  return context.measureText(text).width + text.length * letterSpacing * 100;
};

/** Reparte palabras en `count` líneas minimizando la línea más ancha. */
const balance = (words: string[], count: number, measure: (t: string) => number) => {
  const memo = new Map<string, { width: number; lines: string[] }>();
  const solve = (start: number, left: number): { width: number; lines: string[] } => {
    const key = `${start}:${left}`;
    const cached = memo.get(key);
    if (cached) return cached;
    let best = { width: Infinity, lines: [] as string[] };
    if (left === 1) {
      const line = words.slice(start).join(" ");
      best = { width: measure(line), lines: [line] };
    } else {
      for (let end = start + 1; end <= words.length - left + 1; end++) {
        const line = words.slice(start, end).join(" ");
        const rest = solve(end, left - 1);
        const width = Math.max(measure(line), rest.width);
        if (width < best.width) best = { width, lines: [line, ...rest.lines] };
      }
    }
    memo.set(key, best);
    return best;
  };
  return solve(0, count);
};

const cache = new Map<string, { fontSize: number; lines: string[] }>();

/** Mayor tamaño de letra (y corte de líneas) que cabe en la caja. Nunca desborda. */
export const fitText = (options: FitOptions): { fontSize: number; lines: string[] } => {
  const key = JSON.stringify(options);
  const cached = cache.get(key);
  if (cached) return cached;

  const { text, maxWidth, maxHeight, maxFontSize, maxLines, weight, lineHeight, letterSpacing, family = fontFamily } = options;
  const words = text.trim().split(/\s+/);
  const measure = (t: string) => widthAt100(t, weight, letterSpacing, family);
  if (text.includes("\n")) {
    // Cortes de línea elegidos a mano: se respetan y solo se ajusta el tamaño.
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const width = Math.max(...lines.map(measure));
    const fontSize = Math.floor(Math.min(maxFontSize, (maxWidth / width) * 100, maxHeight / (lines.length * lineHeight)));
    const manual = { fontSize, lines };
    cache.set(key, manual);
    return manual;
  }
  let best = { fontSize: 0, lines: [text] };
  for (let count = 1; count <= Math.min(maxLines, words.length); count++) {
    const { width, lines } = balance(words, count, measure);
    const fontSize = Math.floor(
      Math.min(maxFontSize, (maxWidth / width) * 100, maxHeight / (count * lineHeight)),
    );
    if (fontSize > best.fontSize) best = { fontSize, lines };
  }
  cache.set(key, best);
  return best;
};
