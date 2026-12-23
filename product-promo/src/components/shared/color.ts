type Rgb = [number, number, number];

const toRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const toHex = (rgb: Rgb) =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

export const mix = (from: string, to: string, amount: number) => {
  const a = toRgb(from);
  const b = toRgb(to);
  const channel = (i: 0 | 1 | 2) => a[i] + (b[i] - a[i]) * amount;
  return toHex([channel(0), channel(1), channel(2)]);
};

export const alpha = (hex: string, opacity: number) => `rgba(${toRgb(hex).join(', ')}, ${opacity})`;

const luminance = (hex: string) => {
  const linear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = toRgb(hex);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

const contrast = (a: string, b: string) => {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const mostReadable = (background: string, light: string, dark: string) =>
  contrast(background, light) >= contrast(background, dark) ? light : dark;

export type Palette = {
  background: string;
  accent: string;
  /** Acento corregido para que siempre se lea como texto sobre el fondo. */
  accentText: string;
  onAccent: string;
  text: string;
  muted: string;
  shadow: string;
};

/** Deriva todos los colores del vídeo de los dos que trae el producto. */
export const createPalette = (background: string, accent: string): Palette => {
  const text = mostReadable(background, mix('#ffffff', accent, 0.05), mix('#0b0b0d', accent, 0.08));

  let accentText = accent;
  for (let i = 1; i <= 10 && contrast(accentText, background) < 3.5; i++) {
    accentText = mix(accent, text, i / 10);
  }

  return {
    background,
    accent,
    accentText,
    onAccent: mostReadable(accent, '#ffffff', mix('#0b0b0d', accent, 0.1)),
    text,
    muted: mix(text, background, 0.35),
    shadow: mix('#000000', background, 0.12),
  };
};
