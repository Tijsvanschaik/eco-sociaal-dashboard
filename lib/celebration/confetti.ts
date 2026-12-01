/**
 * Brief confetti burst after a successful activity save.
 * Respects prefers-reduced-motion.
 */
export async function fireActivityConfetti(): Promise<void> {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "test") return;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  try {
    const { default: confetti } = await import("canvas-confetti");
    confetti({
      particleCount: 80,
      spread: 62,
      origin: { y: 0.72 },
      colors: ["#5B7711", "#4C1365", "#D5E6A5", "#F3EAFA"],
      disableForReducedMotion: true,
    });
  } catch {
    // Canvas unavailable (SSR/tests) — skip silently.
  }
}
