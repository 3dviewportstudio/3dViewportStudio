/** Todos los tiempos en fotogramas a 30 fps. Los de cada escena son relativos a su inicio. */
export const VIDEO = { width: 1080, height: 1920, fps: 30, durationInFrames: 450 } as const;

/** Lo que tarda en entrar un plano. El corte queda a la mitad, sobre el golpe de la música (120 por minuto = 15 fotogramas). */
export const PUSH = 10;

/** Golpe de música en el que cae cada corte: gancho, tres beneficios y cierre. */
export const CUTS = [0, 90, 165, 225, 300] as const;

export const HOOK = { badge: 9, light: 45 } as const;
/** Cremallera (solo productos con `openFrames`): cuándo se abre y se cierra en cada plano, y cuánto tarda. */
export const ZIP = {
  hook: { open: 12, close: 54 },
  benefits: { open: 10, close: 500 },
  close: { open: 62, close: 104 },
  length: 30,
} as const;
export const CLOSE = { strike: 8, price: 14, cta: 50, arrows: 62 } as const;
