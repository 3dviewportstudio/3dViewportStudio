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
  watermarkText?: string;
  /** Solo para marcas inventadas: aviso fijo todo el vídeo y cierre sin carrito ni flechas. */
  exampleLabel?: string;
  /** Música: ruta relativa a public/ (o URL https). Si falta, suena la base propia. */
  musicPath?: string;
};

export type PromoProps = {
  product: Product;
  showWatermark: boolean;
};
