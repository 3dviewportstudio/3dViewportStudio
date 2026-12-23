/** Márgenes iguales a los lados: todo queda centrado y libre de los botones y la descripción de TikTok. */
export const SAFE = { left: 120, right: 120, top: 170, bottom: 370 } as const;
export const CONTENT_WIDTH = 1080 - SAFE.left - SAFE.right;
/** Donde empiezan los titulares: justo debajo del aviso de ejemplo. */
export const HEADLINE_TOP = SAFE.top + 100;

export const SHADOW = "0 24px 60px rgba(0, 0, 0, 0.28), inset 0 0 0 2px rgba(255, 255, 255, 0.08)";
export const RADIUS = 44;
