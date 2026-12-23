import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha, type Palette} from '../shared/color';
import {KenBurnsImage} from '../shared/KenBurnsImage';
import {tween} from '../shared/motion';
import {CONTENT_WIDTH, MARGIN, WIDTH} from '../shared/video';
import {OFFER_PHOTO, SCENES} from './timing';

type Pose = {x: number; y: number; width: number; height: number; radius: number};

const INTRO: Pose = {x: MARGIN, y: 440, width: CONTENT_WIDTH, height: 1240, radius: 56};
const FEATURES: Pose = {x: 0, y: 0, width: WIDTH, height: 980, radius: 0};
const OFFER: Pose = {x: MARGIN, ...OFFER_PHOTO, radius: 48};

/** Los cambios de pose empiezan un poco antes del corte para que no se note. */
const LEAD = 8;

type Props = {src: string; fit: 'cover' | 'contain'; palette: Palette};

/** La foto es una sola capa que viaja entre escenas, sin cortes. */
export const ProductStage = ({src, fit, palette}: Props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const move = (start: number) =>
    spring({frame: frame - start + LEAD, fps, durationInFrames: 34, config: {damping: 200}});

  const enter = spring({frame: frame - 4, fps, durationInFrames: 34, config: {damping: 200}});
  const toFeatures = move(SCENES.features.from);
  const toOffer = move(SCENES.offer.from);

  const pose = (key: keyof Pose) =>
    interpolate(toFeatures + toOffer, [0, 1, 2], [INTRO[key], FEATURES[key], OFFER[key]]);

  const framed = fit === 'cover';

  return (
    <div
      style={{
        position: 'absolute',
        left: pose('x'),
        top: pose('y'),
        width: pose('width'),
        height: pose('height'),
        transform: `translateY(${(1 - enter) * 260}px) scale(${interpolate(enter, [0, 1], [0.86, 1])})`,
        opacity: tween(frame, 4, 14),
        borderRadius: pose('radius'),
        boxShadow: framed
          ? `0 60px 110px -20px ${alpha(palette.shadow, 0.5)}, 0 18px 40px -10px ${alpha(palette.shadow, 0.35)}`
          : undefined,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 'inherit',
          overflow: framed ? 'hidden' : 'visible',
          padding: framed ? 0 : 60,
          boxSizing: 'border-box',
        }}
      >
        {/* La foto llega ampliada y se asienta; en el cierre se abre para ver el producto entero. */}
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${interpolate(enter, [0, 1], [1.35, 1]) * interpolate(toOffer, [0, 1], [1, 0.9])})`,
          }}
        >
          <KenBurnsImage src={src} fit={fit} shadow={framed ? undefined : alpha(palette.shadow, 0.45)} />
        </div>
        {/* A sangre, la barra de progreso queda sobre la foto: este velo la mantiene legible. */}
        {framed ? (
          <div
            style={{
              position: 'absolute',
              inset: '0 0 auto',
              height: 240,
              opacity: toFeatures - toOffer,
              background: `linear-gradient(${palette.background}, ${alpha(palette.background, 0)})`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
