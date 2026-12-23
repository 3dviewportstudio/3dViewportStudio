import {loadFont} from '@remotion/google-fonts/Montserrat';
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';

const {fontFamily, waitUntilDone} = loadFont('normal', {
  weights: ['500', '700', '800'],
  subsets: ['latin', 'latin-ext'],
});

export {fontFamily};

/** El texto se mide para ajustarlo al ancho, así que no se pinta hasta tener la fuente. */
export const useFontReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Cargando Montserrat'));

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
