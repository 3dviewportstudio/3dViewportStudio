import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";

const { fontFamily, waitUntilDone } = loadFont("normal", {
  weights: ["700", "800"],
  subsets: ["latin", "latin-ext"],
});

export { fontFamily };

/** El autoajuste mide texto: hay que esperar a la fuente real antes de pintar. */
export const useFontReady = (): boolean => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Cargando la tipografía"));
  useEffect(() => {
    waitUntilDone()
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return ready;
};
