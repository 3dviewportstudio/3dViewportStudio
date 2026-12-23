import {useMemo} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import type {Product} from '../../types';
import {createPalette} from '../shared/color';
import {useFontReady} from '../shared/font';
import {GradientBackground} from '../shared/GradientBackground';
import {ProgressBar} from '../shared/ProgressBar';
import {FeaturesScene} from './FeaturesScene';
import {IntroScene} from './IntroScene';
import {OfferScene} from './OfferScene';
import {ProductStage} from './ProductStage';
import {SCENES} from './timing';

export const ProductPromo = (product: Product) => {
  const fontReady = useFontReady();
  const {backgroundColor, accentColor} = product;
  const palette = useMemo(
    () => createPalette(backgroundColor, accentColor),
    [backgroundColor, accentColor],
  );

  if (!fontReady) {
    return null;
  }

  return (
    <AbsoluteFill>
      <GradientBackground palette={palette} />
      <ProductStage src={product.imagePath} fit={product.imageFit ?? 'cover'} palette={palette} />
      <Sequence name="1 · Marca" {...SCENES.intro}>
        <IntroScene brand={product.brand} palette={palette} />
      </Sequence>
      <Sequence name="2 · Características" {...SCENES.features}>
        <FeaturesScene features={product.features} palette={palette} />
      </Sequence>
      <Sequence name="3 · Oferta" {...SCENES.offer}>
        <OfferScene product={product} palette={palette} />
      </Sequence>
      <ProgressBar color={palette.accent} />
    </AbsoluteFill>
  );
};
