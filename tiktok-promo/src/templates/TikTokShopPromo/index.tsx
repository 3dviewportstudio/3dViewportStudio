import { AbsoluteFill, Sequence } from "remotion";
import { ExampleLabel } from "../../components/ExampleLabel";
import { Music } from "../../components/Music";
import { PushIn } from "../../components/PushIn";
import { Watermark } from "../../components/Watermark";
import { useFontReady } from "../../theme/font";
import { createTheme } from "../../theme/scheme";
import type { PromoProps } from "../../types";
import { BenefitScene } from "./BenefitScene";
import { CloseScene } from "./CloseScene";
import { HookScene } from "./HookScene";
import { CUTS, PUSH, VIDEO } from "./timing";

const NAMES = ["Gancho", "Beneficio 1", "Beneficio 2", "Beneficio 3", "Cierre"];
const HALF = PUSH / 2;

export const TikTokShopPromo: React.FC<PromoProps> = ({ product, showWatermark }) => {
  const fontReady = useFontReady();
  const theme = createTheme(product.backgroundColor, product.accentColor, product.stageColor);
  if (!fontReady) return <AbsoluteFill style={{ backgroundColor: theme.base.bg }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.base.bg }}>
      {CUTS.map((cut, i) => {
        const from = i === 0 ? 0 : cut - HALF;
        const next = CUTS[i + 1];
        // Cada plano dura hasta que el siguiente ha terminado de taparlo.
        const duration = (next === undefined ? VIDEO.durationInFrames : next + HALF) - from;
        return (
          <Sequence key={cut} name={`${i + 1} ${NAMES[i]}`} from={from} durationInFrames={duration}>
            <PushIn enter={i > 0} leaveAt={next === undefined ? undefined : duration - PUSH}>
              {i === 0 ? <HookScene product={product} theme={theme} /> : null}
              {i === 1 || i === 2 || i === 3 ? <BenefitScene product={product} theme={theme} index={(i - 1) as 0 | 1 | 2} duration={duration} /> : null}
              {i === 4 ? <CloseScene product={product} theme={theme} /> : null}
            </PushIn>
          </Sequence>
        );
      })}
      <Music path={product.musicPath} />
      {product.exampleLabel ? <ExampleLabel text={product.exampleLabel} /> : null}
      {showWatermark ? <Watermark text={product.watermarkText} /> : null}
    </AbsoluteFill>
  );
};
