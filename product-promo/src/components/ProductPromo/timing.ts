/** Guion de la plantilla, en frames a 30 fps. */
export const SCENES = {
  intro: {from: 0, durationInFrames: 90},
  features: {from: 90, durationInFrames: 210},
  offer: {from: 300, durationInFrames: 150},
} as const;

/** Hueco de la foto en el cierre; el nombre se coloca a su derecha. */
export const OFFER_PHOTO = {y: 170, width: 500, height: 740} as const;

export const PROMO_DURATION = 450;
