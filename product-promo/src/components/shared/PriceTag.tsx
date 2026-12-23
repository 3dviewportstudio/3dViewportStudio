import {useCurrentFrame} from 'remotion';
import type {Palette} from './color';
import {FitLines} from './FitLines';
import {fontFamily} from './font';
import {tween, useSpringIn} from './motion';

type Props = {
  price: number;
  oldPrice?: number | null;
  currency?: string;
  palette: Palette;
  delay?: number;
};

const formatPrice = (value: number, currency: string) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);

export const PriceTag = ({price, oldPrice, currency = 'EUR', palette, delay = 0}: Props) => {
  const frame = useCurrentFrame() - delay;
  const oldIn = useSpringIn(delay, 20);
  const strike = tween(frame, 14, 26);
  const hasOldPrice = typeof oldPrice === 'number' && oldPrice > price;
  const priceIn = useSpringIn(delay + (hasOldPrice ? 24 : 6), 28, true);

  return (
    <div style={{fontFamily}}>
      {hasOldPrice ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 32, opacity: oldIn, height: 84}}>
          <div style={{position: 'relative', fontSize: 68, fontWeight: 500, color: palette.muted}}>
            {formatPrice(oldPrice, currency)}
            <div
              style={{
                position: 'absolute',
                left: -8,
                right: -8,
                top: '52%',
                height: 7,
                borderRadius: 4,
                backgroundColor: palette.accentText,
                transformOrigin: 'left',
                transform: `scaleX(${strike})`,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 46,
              fontWeight: 700,
              padding: '8px 26px',
              borderRadius: 40,
              color: palette.background,
              backgroundColor: palette.text,
              transform: `scale(${priceIn})`,
            }}
          >
            −{Math.round((1 - price / oldPrice) * 100)}%
          </div>
        </div>
      ) : null}
      <div
        style={{
          color: palette.accentText,
          opacity: Math.min(1, priceIn * 2),
          transformOrigin: 'left center',
          transform: `scale(${0.6 + priceIn * 0.4})`,
        }}
      >
        <FitLines text={formatPrice(price, currency)} maxFontSize={224} tracking={-0.035} lineHeight={1.1} />
      </div>
    </div>
  );
};
