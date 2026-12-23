import { contrast, mix, mostReadable } from "./color";

/** Colores ya resueltos con contraste legible. Los componentes solo conocen esto. */
export type Scheme = {
  bg: string;
  bgLift: string;
  bgDeep: string;
  /** Texto sobre bg. */
  fg: string;
  /** Bloques destacados sobre bg (botón, resaltado, insignia). */
  pop: string;
  onPop: string;
  /** Tarjetas. */
  card: string;
  onCard: string;
  /** accentColor exacto del cliente; `card` siempre contrasta con él. */
  accent: string;
  onAccent: string;
  /** Pedestal sobre el que se apoya el producto. */
  podium: string;
};

const readableOn = (bg: string, tint: string) =>
  mostReadable(bg, [mix("#ffffff", tint, 0.04), mix("#000000", tint, 0.18)]);

const build = (bg: string, preferredPop: string, accent: string, base: string): Scheme => {
  const fg = readableOn(bg, base);
  const pop = contrast(preferredPop, bg) >= 2.5 ? preferredPop : fg;
  const darkCard = mix(base, "#000000", contrast(base, "#ffffff") > 9 ? 0.35 : 0.82);
  const card = mostReadable(accent, ["#ffffff", darkCard]);
  return {
    bg,
    bgLift: mix(bg, "#ffffff", 0.16),
    bgDeep: mix(bg, "#000000", bg === accent || contrast(bg, "#000000") > 10 ? 0.08 : 0.28),
    fg,
    pop,
    // Sobre el fondo invertido el acento da más color que el blanco, si se lee.
    onPop: pop !== accent && contrast(accent, pop) >= 4.5 ? accent : readableOn(pop, base),
    card,
    onCard: readableOn(card, base),
    accent,
    onAccent: readableOn(accent, base),
    podium: contrast(bg, "#ffffff") < 3 ? mix(bg, "#ffffff", 0.55) : mix(bg, "#ffffff", 0.15),
  };
};

export type Theme = { base: Scheme; flip: Scheme };

/** `base` usa el fondo del cliente; `flip` invierte: fondo de acento (o `stageColor`) para los golpes de ritmo. */
export const createTheme = (backgroundColor: string, accentColor: string, stageColor = accentColor): Theme => ({
  base: build(backgroundColor, accentColor, accentColor, backgroundColor),
  flip: build(stageColor, backgroundColor, accentColor, backgroundColor),
});
