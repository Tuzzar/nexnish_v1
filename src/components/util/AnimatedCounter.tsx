import { useEffect, useRef, useState } from "react";

interface Props {
  value: string;
  duration?: number;
  className?: string;
}

/** Animates the numeric portion of a string (e.g. "50+", "4.9★", "12"). */
export function AnimatedCounter({ value, duration = 1400, className }: Props) {
  const match = value.match(/^([\d.]+)(.*)$/);
  const target = match ? parseFloat(match[1]) : NaN;
  const suffix = match ? match[2] : "";
  const isFloat = match ? match[1].includes(".") : false;

  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(isNaN(target) ? value : (isFloat ? "0.0" : "0") + suffix);
  const started = useRef(false);

  useEffect(() => {
    if (isNaN(target)) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setDisplay(value);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !started.current) {
            started.current = true;
            io.disconnect();
            const start = performance.now();
            const tick = (now: number) => {
              const p = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              const current = target * eased;
              setDisplay((isFloat ? current.toFixed(1) : Math.round(current).toString()) + suffix);
              if (p < 1) requestAnimationFrame(tick);
              else setDisplay(value);
            };
            requestAnimationFrame(tick);
            break;
          }
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, suffix, isFloat, duration, value]);

  return <span ref={ref} className={className}>{display}</span>;
}
