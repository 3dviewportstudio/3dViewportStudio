type Rgb = [number, number, number];

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const parse = (color: string): Rgb => {
  const match = HEX.exec(color.trim());
  if (!match) throw new Error(`Color no válido: "${color}". Usa formato #RRGGBB.`);
  const raw = match[1] as string;
  const hex = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const mix = (from: string, to: string, amount: number): string => {
  const a = parse(from);
  const b = parse(to);
  return `#${a
    .map((v, i) => Math.round(v + ((b[i] as number) - v) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
};

export const alpha = (color: string, opacity: number): string =>
  `rgba(${parse(color).join(", ")}, ${opacity})`;

const luminance = (color: string): number => {
  const [r, g, b] = parse(color).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** De las opciones dadas, la que mejor se lee sobre `background`. */
export const mostReadable = (background: string, options: string[]): string =>
  options.reduce((best, o) => (contrast(o, background) > contrast(best, background) ? o : best));
