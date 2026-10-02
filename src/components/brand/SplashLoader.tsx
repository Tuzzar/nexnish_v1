import { useEffect, useState } from "react";

export function SplashLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("nn-splash-shown")) {
      setVisible(false);
      return;
    }
    const t1 = setTimeout(() => setFading(true), 900);
    const t2 = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("nn-splash-shown", "1");
    }, 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] grid place-items-center bg-background transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 60% 50% at 50% 40%, oklch(0.74 0.19 50 / 0.18), transparent 60%)",
      }}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="relative">
          <div className="absolute inset-0 -m-6 rounded-full bg-[image:var(--gradient-sunset)] opacity-40 blur-2xl animate-glow-pulse" />
          <img
            src="/favicon.svg"
            width={76}
            height={76}
            alt="NexNish"
            className="relative drop-shadow-[0_4px_24px_rgba(242,106,31,0.5)] animate-fade-in-up"
          />
        </div>
        <div className="font-display text-lg font-semibold tracking-[0.3em] gradient-text animate-fade-in-up">
          NEXNISH
        </div>
        <div className="text-[10px] tracking-[0.4em] text-muted-foreground animate-fade-in">
          BUILD · SELL · GROW
        </div>
      </div>
    </div>
  );
}
