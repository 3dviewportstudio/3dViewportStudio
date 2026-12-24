/** Fotogramas a 30 fps. La música va a 120 golpes por minuto: uno cada 15 fotogramas. */
export { VIDEO } from "../TikTokShopPromo/timing";
/** Gancho, tres beneficios y cierre. Cada corte cae en un golpe. */
export const CUTS = [0, 90, 165, 225, 300] as const;
/** Lo que dura la parte rápida de una transición. */
export const WIPE = 10;
/** Cierre, a la vez que la voz: "la marca es inventada", "¡pero el vídeo no!" y "¿quieres uno así para tu tienda?". */
export const CLOSE = { price: 309, stamp: 321, pull: 343, notVideo: 348, replay: 366, shop: 390, cta: 394 } as const;
