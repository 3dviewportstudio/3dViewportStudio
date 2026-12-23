import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { PUSH } from "../templates/TikTokShopPromo/timing";

/** El plano nuevo entra empujando desde abajo; el que se va (`leaveAt`) sube más despacio y se oscurece. */
export const PushIn: React.FC<{ enter?: boolean; leaveAt?: number; children: ReactNode }> = ({ enter = true, leaveAt, children }) => {
  const frame = useCurrentFrame();
  const range = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.1, 1) } as const;
  const y = enter ? interpolate(frame, [0, PUSH], [1920, 0], range) : 0;
  const out = leaveAt === undefined ? 0 : interpolate(frame, [leaveAt, leaveAt + PUSH], [0, 1], range);
  return (
    <AbsoluteFill style={{ transform: `translateY(${y - out * 700}px)`, overflow: "hidden" }}>
      {children}
      {out > 0 ? <AbsoluteFill style={{ background: "#000", opacity: out * 0.35 }} /> : null}
    </AbsoluteFill>
  );
};
