/** Todos los tiempos en fotogramas a 30 fps. Los de cada escena son relativos a su inicio. */
export const VIDEO = { width: 1080, height: 1920, fps: 30, durationInFrames: 450 } as const;

export const SCENES = {
  hook: { from: 0, durationInFrames: 90 },
  benefits: { from: 90, durationInFrames: 210 },
  close: { from: 300, durationInFrames: 150 },
} as const;

export const HOOK = { badge: 9, flip: 45, tag: 53 } as const;
export const BENEFIT_STARTS = [6, 75, 135] as const;
export const CLOSE = { enter: 2, strike: 16, price: 26, cta: 53, arrows: 62, flip: 90 } as const;
