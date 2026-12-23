import { Easing, interpolate, spring, type SpringConfig } from "remotion";

export const SNAPPY: Partial<SpringConfig> = { damping: 15, stiffness: 190, mass: 0.7 };
export const SMOOTH: Partial<SpringConfig> = { damping: 22, stiffness: 150, mass: 0.8 };

/** Spring que arranca en `at` (admite negativos para empezar ya avanzado). */
export const pop = (frame: number, fps: number, at: number, config = SNAPPY) =>
  spring({ frame: frame - at, fps, config });

/** Golpe corto: sube a 1 y vuelve a 0 a partir de `at`. */
export const punch = (frame: number, at: number, length = 12) =>
  interpolate(frame, [at, at + length * 0.25, at + length], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

export const tween = (frame: number, at: number, length: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [at, at + length], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** De 0 (cerrado) a 1 (abierto) y vuelta a 0, con arranque y frenada suaves. */
export const openClose = (frame: number, { open, close }: { open: number; close: number }, length: number) =>
  tween(frame, open, length) - tween(frame, close, length);
