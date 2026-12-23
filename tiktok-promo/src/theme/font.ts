import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/** Fuentes libres (OFL) guardadas en public/fonts: el vídeo sale igual sin internet. */
const FONTS = [
  { family: "Plus Jakarta Sans", file: "fonts/plus-jakarta-sans.woff2", weight: "700 800" },
  { family: "Sofia Sans Extra Condensed", file: "fonts/sofia-sans-extra-condensed-900.woff2", weight: "900" },
] as const;

/** Textos pequeños. */
export const fontFamily = `"${FONTS[0].family}"`;
/** Titulares y precio: estrecha y gruesa, llena el ancho con letra mucho más alta. */
export const displayFamily = `"${FONTS[1].family}"`;

let loading: Promise<unknown> | null = null;
const loadFonts = () =>
  (loading ??= Promise.all(
    FONTS.map(async ({ family, file, weight }) => {
      // El tipo de TypeScript de `document.fonts` no incluye `add`.
      (document.fonts as unknown as Set<FontFace>).add(await new FontFace(family, `url(${staticFile(file)})`, { weight }).load());
    }),
  ));

/** El autoajuste mide texto: hay que esperar a las fuentes reales antes de pintar. */
export const useFontReady = (): boolean => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Cargando la tipografía"));
  useEffect(() => {
    loadFonts()
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return ready;
};
