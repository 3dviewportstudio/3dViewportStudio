import { useCurrentFrame, useVideoConfig } from "remotion";
import { RADIUS, SHADOW } from "../theme/layout";
import { alpha, mix } from "../theme/color";
import { fitText } from "../theme/fitText";
import { fontFamily } from "../theme/font";
import { pop, SMOOTH, tween } from "../theme/motion";
import type { Scheme } from "../theme/scheme";
import { FitText } from "./FitText";

type Props = {
  index: number; text: string; scheme: Scheme; width: number; height: number;
  /** Entrada y fotograma en que deja de ser la activa. */
  at: number; until: number;
  /** Tamaño de letra común a todos los beneficios. */
  fontSize: number;
};

const ICON = 0.46;

/** La misma letra para todos los beneficios: manda el texto más largo. */
export const featureFontSize = (features: readonly string[], width: number, height: number): number =>
  Math.min(...features.map((text) => fitText({
    text, maxWidth: width - 112 - height * ICON, maxHeight: height - 44, maxFontSize: 66, maxLines: 2,
    weight: 800, lineHeight: 1.08, letterSpacing: -0.005,
  }).fontSize));

/** Beneficio: entra en color de acento y pasa a tarjeta neutra cuando llega el siguiente. */
export const FeatureRow: React.FC<Props> = ({ index, text, scheme, width, height, at, until, fontSize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps, at, SMOOTH);
  const check = pop(frame, fps, at + 7);
  const active = 1 - tween(frame, until, 6);
  const icon = height * ICON;
  const background = mix(scheme.card, scheme.accent, active);
  const color = active > 0.5 ? scheme.onAccent : scheme.onCard;
  const disc = mix(scheme.accent, scheme.onAccent, active);
  if (frame < at) {
    // Hueco numerado: anticipa que quedan beneficios por ver.
    return (
      <div
        style={{
          width, height, boxSizing: "border-box", padding: "0 58px", borderRadius: RADIUS,
          display: "flex", alignItems: "center", background: alpha(scheme.fg, 0.07), color: alpha(scheme.fg, 0.28),
          fontFamily, fontWeight: 800, fontSize: height * 0.45,
        }}
      >
        {index}
      </div>
    );
  }
  return (
    <div
      style={{
        width, height, boxSizing: "border-box", padding: "0 40px", borderRadius: RADIUS, boxShadow: SHADOW,
        display: "flex", alignItems: "center", gap: 32, background, color,
        transform: `translateX(${(1 - enter) * -900}px)`,
      }}
    >
      <svg viewBox="0 0 48 48" width={icon} height={icon} style={{ flexShrink: 0, transform: `scale(${check})` }}>
        <circle cx={24} cy={24} r={24} fill={disc} />
        <path
          d="M13.5 25 21 32.5 35 17" fill="none" stroke={active > 0.5 ? scheme.accent : scheme.onAccent}
          strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tween(frame, at + 9, 8)}
        />
      </svg>
      <FitText text={text} maxWidth={width - 80 - 32 - icon} maxHeight={height - 44} maxFontSize={fontSize} maxLines={2} />
    </div>
  );
};
