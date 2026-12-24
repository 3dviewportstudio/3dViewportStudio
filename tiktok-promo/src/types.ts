/** Encuadre de un beneficio: qué punto de la foto (0-1) queda en el centro y a qué aumento (1 = foto de 1000 px). */
export type Shot = { x: number; y: number; zoom: number; rotate?: number };

export type Product = {
  id: string;
  hookText: string;
  name: string;
  brand: string;
  price: string;
  /** Solo si el descuento es real. Van juntos: o los dos o ninguno. */
  oldPrice?: string;
  discountBadge?: string;
  ctaText: string;
  accentColor: string;
  backgroundColor: string;
  /** Fondo de los golpes de ritmo cuando el producto es del color de acento y se perdería sobre él. */
  stageColor?: string;
  /** Ruta relativa a public/ (o URL https). */
  imagePath: string;
  /** Fotos de la cremallera abriéndose: `<imagePath sin .png>-00.png`, `-01.png`... Si falta, imagen fija. */
  openFrames?: number;
  features: [string, string, string];
  /** Un encuadre por beneficio. Si falta, uno entero y dos de detalle genéricos. */
  shots?: [Shot, Shot, Shot];
  /** "luz": el producto ilumina la escena y, en el 2.º beneficio, sube en tres niveles. "vapor": sale humo de arriba. */
  effect?: "luz" | "vapor";
  /** Vídeo con animación gráfica propia (plantilla MotionPromo). Si falta, se usa TikTokShopPromo. */
  motion?: "lampara" | "taza" | "mochila" | "auriculares";
  watermarkText?: string;
  /** Solo para marcas inventadas: aviso fijo todo el vídeo y cierre sin carrito ni flechas. */
  exampleLabel?: string;
  /** Música: ruta relativa a public/ (o URL https). Si falta, suena la de por defecto. */
  musicPath?: string;
};

export type PromoProps = {
  product: Product;
  showWatermark: boolean;
};
