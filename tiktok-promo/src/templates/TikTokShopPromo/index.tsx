import { AbsoluteFill, Sequence } from "remotion";
import { ExampleLabel } from "../../components/ExampleLabel";
import { Music } from "../../components/Music";
import { ProgressBar } from "../../components/ProgressBar";
import { SlashTransition } from "../../components/SlashTransition";
import { Watermark } from "../../components/Watermark";
import { useFontReady } from "../../theme/font";
import { createTheme } from "../../theme/scheme";
import type { PromoProps } from "../../types";
import { BenefitsScene } from "./BenefitsScene";
import { CloseScene } from "./CloseScene";
import { HookScene } from "./HookScene";
import { SCENES } from "./timing";

export const TikTokShopPromo: React.FC<PromoProps> = ({ product, showWatermark }) => {
  const fontReady = useFontReady();
  const theme = createTheme(product.backgroundColor, product.accentColor, product.stageColor);
  if (!fontReady) return <AbsoluteFill style={{ backgroundColor: theme.base.bg }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.base.bg }}>
      <Sequence name="1 Gancho" {...SCENES.hook}>
        <HookScene product={product} theme={theme} />
      </Sequence>
      <Sequence name="2 Beneficios" {...SCENES.benefits}>
        <BenefitsScene product={product} theme={theme} />
      </Sequence>
      <Sequence name="3 Cierre" {...SCENES.close}>
        <CloseScene product={product} theme={theme} />
      </Sequence>
      <SlashTransition cutAt={SCENES.benefits.from} colors={[theme.base.card, theme.base.bg]} />
      <SlashTransition cutAt={SCENES.close.from} colors={[theme.base.card, theme.base.pop]} />
      <Music path={product.musicPath} />
      <ProgressBar />
      {product.exampleLabel ? <ExampleLabel text={product.exampleLabel} /> : null}
      {showWatermark ? <Watermark text={product.watermarkText} /> : null}
    </AbsoluteFill>
  );
};
