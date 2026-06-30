import confetti from "canvas-confetti";
import { toast } from "sonner";

const SUNSET = ["#ff7a3d", "#ff5722", "#ffb27a", "#ffd6a8", "#ffffff"];

let lastFire = 0;

/** Confetti puff + success toast. Throttled to avoid spam. */
export function celebrate(message: string, description?: string) {
  const now = Date.now();
  if (now - lastFire > 600 && typeof window !== "undefined") {
    lastFire = now;
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 70,
        spread: 70,
        startVelocity: 38,
        scalar: 0.9,
        ticks: 140,
        origin: { x: 0.5, y: 0.7 },
        colors: SUNSET,
        zIndex: 9999,
        disableForReducedMotion: true,
      });
    }
  }
  toast.success(message, description ? { description } : undefined);
}
