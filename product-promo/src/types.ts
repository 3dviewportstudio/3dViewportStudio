import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

const text = z.string().trim().min(1);
const hexColor = () =>
  zColor().refine((v) => /^#[0-9a-fA-F]{6}$/.test(v), 'Debe ser un color #rrggbb');

export const productSchema = z.object({
  /** Se usa como nombre de archivo y en el id de la composición. */
  id: z.string().regex(/^[a-zA-Z0-9-]+$/, 'Solo letras, números y guiones'),
  name: text,
  brand: text,
  price: z.number().positive(),
  oldPrice: z.number().positive().nullable().optional(),
  ctaText: text,
  accentColor: hexColor(),
  backgroundColor: hexColor(),
  /** Ruta relativa a public/. */
  imagePath: text,
  features: z.array(text).length(3),
  /** Código ISO 4217. Si falta se usa EUR. */
  currency: z.string().length(3).optional(),
  imageFit: z.enum(['cover', 'contain']).optional(),
});

export type Product = z.infer<typeof productSchema>;

export const productsSchema = z
  .array(productSchema)
  .min(1)
  .superRefine((products, ctx) => {
    const seen = new Set<string>();
    products.forEach((product, index) => {
      if (seen.has(product.id)) {
        ctx.addIssue({code: 'custom', path: [index, 'id'], message: `id repetido: ${product.id}`});
      }
      seen.add(product.id);
    });
  });
