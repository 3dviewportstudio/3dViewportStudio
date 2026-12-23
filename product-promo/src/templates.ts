import type {ComponentType} from 'react';
import {ProductPromo} from './components/ProductPromo';
import {PROMO_DURATION} from './components/ProductPromo/timing';
import type {Product} from './types';

export type Template = {
  /** Id de la composición: lo que se pasa a `render:all -- --template=<id>`. */
  id: string;
  component: ComponentType<Product>;
  durationInFrames: number;
};

/** Para añadir una plantilla: crea su carpeta en src/components/ y regístrala aquí. */
export const templates: Template[] = [
  {id: 'ProductPromo', component: ProductPromo, durationInFrames: PROMO_DURATION},
];
