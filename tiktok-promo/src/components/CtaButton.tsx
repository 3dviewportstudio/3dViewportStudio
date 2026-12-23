import { useCurrentFrame, useVideoConfig } from "remotion";
import { alpha } from "../theme/color";
import { SHADOW } from "../theme/layout";
import { pop } from "../theme/motion";
import type { Scheme } from "../theme/scheme";
import { displayFamily } from "../theme/font";
import { FitText } from "./FitText";

type Props = { text: string; scheme: Scheme; width: number; height: number; at: number; cart?: boolean };

export const CtaButton: React.FC<Props> = ({ text, scheme, width, height, at, cart = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const t = frame - at;
  const enter = pop(frame, fps, at);
  const beat = t > 14 ? Math.max(0, Math.sin((t - 14) / 4.8)) * 0.035 : 0;
  const shine = ((t + 20) % 48) / 26;
  const icon = height * 0.5;
  return (
    <div
      style={{
        position: "relative", overflow: "hidden", width, height, boxSizing: "border-box", padding: "0 44px",
        borderRadius: height / 2, background: scheme.pop, color: scheme.onPop, boxShadow: SHADOW,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 28,
        transform: `scale(${enter * (1 + beat)})`,
      }}
    >
      {cart ? (
        <svg viewBox="0 0 24 24" width={icon} height={icon} fill="none" stroke={scheme.onPop} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <path d="M2 3.5h2.8l2.6 11.4a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21.5 7.5H6" />
          <circle cx={9.6} cy={20.2} r={1.3} fill={scheme.onPop} />
          <circle cx={17.2} cy={20.2} r={1.3} fill={scheme.onPop} />
        </svg>
      ) : null}
      <FitText text={text} maxWidth={width - 88 - (cart ? 28 + icon : 0)} maxHeight={height - 36} maxFontSize={92} weight={900} family={displayFamily} lineHeight={0.98} letterSpacing={0} maxLines={2} lineStyle={cart ? undefined : () => ({ margin: "0 auto" })} />
      <div
        style={{
          position: "absolute", top: 0, bottom: 0, left: 0, width: 130,
          background: `linear-gradient(90deg, ${alpha("#ffffff", 0)}, ${alpha("#ffffff", 0.28)}, ${alpha("#ffffff", 0)})`,
          transform: `translateX(${-200 + shine * (width + 300)}px) skewX(-18deg)`,
        }}
      />
    </div>
  );
};
