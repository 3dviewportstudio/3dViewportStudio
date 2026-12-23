import type {Product} from '../../types';
import type {Palette} from '../shared/color';
import {CtaButton} from '../shared/CtaButton';
import {FitLines} from '../shared/FitLines';
import {useSpringIn} from '../shared/motion';
import {PriceTag} from '../shared/PriceTag';
import {CONTENT_WIDTH, MARGIN} from '../shared/video';
import {OFFER_PHOTO} from './timing';

const TITLE_GAP = 44;
const TITLE_WIDTH = CONTENT_WIDTH - OFFER_PHOTO.width - TITLE_GAP;

type Props = {product: Product; palette: Palette};

/** 10–15 s: marca, nombre, precio y llamada a la acción. */
export const OfferScene = ({product, palette}: Props) => {
  const title = useSpringIn(8, 26);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          right: MARGIN,
          top: OFFER_PHOTO.y,
          width: TITLE_WIDTH,
          height: OFFER_PHOTO.height,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          opacity: title,
          transform: `translateX(${(1 - title) * 60}px)`,
        }}
      >
        <FitLines
          text={product.brand}
          width={TITLE_WIDTH}
          maxFontSize={44}
          maxLines={product.brand.length > 16 ? 2 : 1}
          weight={700}
          tracking={-0.01}
          style={{color: palette.accentText, marginBottom: 14}}
        />
        <FitLines
          text={product.name}
          width={TITLE_WIDTH}
          maxFontSize={76}
          maxLines={4}
          style={{color: palette.text}}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: MARGIN,
          top: 1010,
          width: CONTENT_WIDTH,
          height: 600,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-evenly',
        }}
      >
        <PriceTag
          price={product.price}
          oldPrice={product.oldPrice}
          currency={product.currency}
          palette={palette}
          delay={18}
        />
        <CtaButton text={product.ctaText} palette={palette} delay={50} />
      </div>
    </>
  );
};
