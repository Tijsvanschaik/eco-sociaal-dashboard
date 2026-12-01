/**
 * Confetti burst after a successful activity save.
 * Respects prefers-reduced-motion. Reuses canvas-confetti (already a dependency).
 */

const BRAND_COLORS = ["#5B7711", "#4C1365", "#D5E6A5", "#F3EAFA", "#EDF7D9"];

export type ConfettiIntensity = "normal" | "celebration";

export async function fireActivityConfetti(
  options: { intensity?: ConfettiIntensity } = {},
): Promise<void> {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "test") return;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const intensity = options.intensity ?? "normal";

  try {
    const { default: confetti } = await import("canvas-confetti");

    if (intensity === "celebration") {
      confetti({
        particleCount: 120,
        spread: 78,
        startVelocity: 48,
        origin: { y: 0.68 },
        colors: BRAND_COLORS,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 58,
        origin: { x: 0, y: 0.72 },
        colors: BRAND_COLORS,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 58,
        origin: { x: 1, y: 0.72 },
        colors: BRAND_COLORS,
        disableForReducedMotion: true,
      });
      window.setTimeout(() => {
        void confetti({
          particleCount: 50,
          spread: 100,
          decay: 0.92,
          origin: { y: 0.55 },
          colors: BRAND_COLORS,
          disableForReducedMotion: true,
        });
      }, 280);
      return;
    }

    confetti({
      particleCount: 80,
      spread: 62,
      origin: { y: 0.72 },
      colors: BRAND_COLORS,
      disableForReducedMotion: true,
    });
  } catch {
    // Canvas unavailable (SSR/tests) — skip silently.
  }
}
