import { useEffect, useState } from "react";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0) {
            const currentProgress = (window.scrollY / totalHeight) * 100;
            setProgress(Math.min(100, Math.max(0, currentProgress)));
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (progress <= 0.5) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] bg-transparent"
    >
      <div
        className="h-full bg-[image:var(--gradient-sunset)] transition-all duration-75 ease-out shadow-[0_0_12px_rgba(242,106,31,0.85)]"
        style={{ width: `${progress}%` }}
      >
        {/* Leading edge laser beam head */}
        <div className="absolute right-0 top-1/2 h-2.5 w-8 -translate-y-1/2 bg-white blur-[2px] opacity-80" />
      </div>
    </div>
  );
}
