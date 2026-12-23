import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { tween } from "../theme/motion";
import type { Scheme, Theme } from "../theme/scheme";

type Props = { theme: Theme; at: number; children: (scheme: Scheme) => ReactNode };

/** Pinta la escena y, desde `at`, un barrido diagonal la recolorea con el esquema invertido. */
export const SchemeFlip: React.FC<Props> = ({ theme, at, children }) => {
  const frame = useCurrentFrame();
  const p = tween(frame, at, 9);
  const x = -20 + p * 140;
  return (
    <>
      {p < 1 ? <AbsoluteFill>{children(theme.base)}</AbsoluteFill> : null}
      {p > 0 ? (
        <AbsoluteFill
          style={p < 1 ? { clipPath: `polygon(0 0, ${x + 15}% 0, ${x - 15}% 100%, 0 100%)` } : undefined}
        >
          {children(theme.flip)}
        </AbsoluteFill>
      ) : null}
    </>
  );
};
