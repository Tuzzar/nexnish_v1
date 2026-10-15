import { useEffect, useRef } from "react";

interface MilkyWayStar {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  color: string;
  isBand: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
}

export function CosmicGalaxy({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Mouse coordinates with gentle lerp
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    // Check dark mode dynamically
    let isDark = document.documentElement.classList.contains("dark");
    const observer = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Handle Reduced Motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const stars: MilkyWayStar[] = [];
    const shootingStars: ShootingStar[] = [];

    // Color palettes tuned to the real Milky Way photo (Cyan -> Rose/Violet -> Silver)
    const getPalette = () => {
      if (isDark) {
        return {
          // Bottom-left cyan / teal nebula
          tealGlow: "rgba(6, 182, 212, 0.22)",
          tealStars: ["#22D3EE", "#67E8F9", "#A5F3FC", "#E0F2FE"],
          // Center core rose / violet / golden dust
          coreGlow: "rgba(168, 85, 247, 0.20)",
          magentaGlow: "rgba(236, 72, 153, 0.16)",
          amberGlow: "rgba(245, 158, 11, 0.14)",
          coreStars: ["#F472B6", "#E879F9", "#C084FC", "#FCD34D", "#FFFFFF", "#FFF7ED"],
          // Distant background stars
          bgStars: ["#FFFFFF", "#E0E7FF", "#F1F5F9", "#F8FAFC", "#FEF08A"],
          meteor: "#E0F2FE",
        };
      } else {
        // Ethereal subtle celestial dawn for light mode
        return {
          tealGlow: "rgba(6, 182, 212, 0.09)",
          tealStars: ["#0891B2", "#0284C7", "#0369A1", "#0284C7"],
          coreGlow: "rgba(147, 51, 234, 0.08)",
          magentaGlow: "rgba(219, 39, 119, 0.07)",
          amberGlow: "rgba(217, 119, 6, 0.07)",
          coreStars: ["#C026D3", "#9333EA", "#EA580C", "#D97706", "#475569"],
          bgStars: ["#64748B", "#475569", "#D97706", "#9333EA", "#0284C7"],
          meteor: "#0284C7",
        };
      }
    };

    const initStars = () => {
      stars.length = 0;
      const palette = getPalette();

      // Milky Way diagonal vector: from bottom-left to top-right
      const angle = -Math.PI / 4.4; // ~-41 degrees diagonal
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const perpCos = -sinA;
      const perpSin = cosA;

      const diagLength = Math.hypot(width, height);
      const cx = width * 0.44;
      const cy = height * 0.52;

      // 1. Milky Way Dense Band Stars (approx 650 stars along diagonal stream)
      const BAND_STARS_COUNT = Math.floor(Math.min(diagLength * 0.8, 750));
      for (let i = 0; i < BAND_STARS_COUNT; i++) {
        // Position along the diagonal spine (-0.65 to +0.65 of diagLength)
        const t = (Math.random() - 0.5) * diagLength * 1.25;

        // Gaussian-like perpendicular spread (wider in center, narrower at edges)
        const normalizedT = t / (diagLength * 0.5);
        const bandWidth = Math.max(30, (1 - Math.abs(normalizedT) * 0.5) * (width * 0.22));
        const spread = (Math.random() - 0.5) * (Math.random() - 0.5) * bandWidth * 2;

        const posX = cx + t * cosA + spread * perpCos;
        const posY = cy + t * sinA + spread * perpSin;

        // Pick color based on position along the diagonal
        let starColor: string;
        if (t < -diagLength * 0.12) {
          // Bottom-left cyan/teal zone
          starColor = palette.tealStars[Math.floor(Math.random() * palette.tealStars.length)];
        } else if (t < diagLength * 0.18) {
          // Center core rose/magenta/amber
          starColor = palette.coreStars[Math.floor(Math.random() * palette.coreStars.length)];
        } else {
          // Top-right cool celestial
          starColor = palette.bgStars[Math.floor(Math.random() * palette.bgStars.length)];
        }

        // Ultra-fine pinpoint stars (0.35px to 1.25px)
        const size = Math.random() < 0.12 ? Math.random() * 0.9 + 0.8 : Math.random() * 0.55 + 0.35;
        const baseAlpha = Math.random() * 0.55 + 0.35;

        stars.push({
          x: posX,
          y: posY,
          size,
          baseAlpha,
          twinkleSpeed: Math.random() * 0.025 + 0.01,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: starColor,
          isBand: true,
        });
      }

      // 2. Ambient Deep-Sky Stars (scattered naturally across the whole sky)
      const AMBIENT_COUNT = Math.floor((width * height) / 4500);
      for (let i = 0; i < AMBIENT_COUNT; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() < 0.08 ? Math.random() * 0.9 + 0.7 : Math.random() * 0.5 + 0.3,
          baseAlpha: Math.random() * 0.45 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.008,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: palette.bgStars[Math.floor(Math.random() * palette.bgStars.length)],
          isBand: false,
        });
      }
    };

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      initStars();
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      targetMouseX = (x / width - 0.5) * 2;
      targetMouseY = (y / height - 0.5) * 2;
    };

    const handleMouseLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    handleResize();

    // Occasional subtle shooting star
    let lastShootingStarTime = 0;
    const spawnShootingStar = () => {
      const angle = -Math.PI / 4 + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 7 + 10;
      const palette = getPalette();

      shootingStars.push({
        x: Math.random() * width * 0.75 + width * 0.1,
        y: Math.random() * height * 0.35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: Math.random() * 45 + 35,
        life: 0,
        maxLife: Math.random() * 28 + 22,
        color: palette.meteor,
      });
    };

    let tick = 0;

    const render = () => {
      if (!isVisible) {
        animId = requestAnimationFrame(render);
        return;
      }

      tick++;
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse parallax
      smoothMouseX += (targetMouseX - smoothMouseX) * 0.03;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.03;

      const palette = getPalette();
      const cx = width * 0.44;
      const cy = height * 0.52;

      // 1. Draw Organic Soft Nebular Clouds (The Milky Way Dust Lane Glow)
      // Bottom-Left Cyan Nebular Glow
      const tealRad = Math.min(width, height) * 0.35;
      const tealX = cx - width * 0.22 + smoothMouseX * 12;
      const tealY = cy + height * 0.18 + smoothMouseY * 12;
      const tealGrad = ctx.createRadialGradient(tealX, tealY, 0, tealX, tealY, tealRad);
      tealGrad.addColorStop(0, palette.tealGlow);
      tealGrad.addColorStop(0.6, "transparent");
      ctx.fillStyle = tealGrad;
      ctx.beginPath();
      ctx.arc(tealX, tealY, tealRad, 0, Math.PI * 2);
      ctx.fill();

      // Center Core Violet / Rose Nebular Glow
      const coreRad = Math.min(width, height) * 0.42;
      const coreX = cx + smoothMouseX * 16;
      const coreY = cy + smoothMouseY * 16;
      const coreGrad = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, coreRad);
      coreGrad.addColorStop(0, palette.coreGlow);
      coreGrad.addColorStop(0.35, palette.magentaGlow);
      coreGrad.addColorStop(0.7, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRad, 0, Math.PI * 2);
      ctx.fill();

      // Center-Right Warm Amber / Gold Nebular Glow
      const amberRad = Math.min(width, height) * 0.32;
      const amberX = cx + width * 0.16 + smoothMouseX * 14;
      const amberY = cy - height * 0.14 + smoothMouseY * 14;
      const amberGrad = ctx.createRadialGradient(amberX, amberY, 0, amberX, amberY, amberRad);
      amberGrad.addColorStop(0, palette.amberGlow);
      amberGrad.addColorStop(0.65, "transparent");
      ctx.fillStyle = amberGrad;
      ctx.beginPath();
      ctx.arc(amberX, amberY, amberRad, 0, Math.PI * 2);
      ctx.fill();

      // 2. Draw Pinpoint Stars
      // Very slow natural cosmic drift
      const driftX = prefersReducedMotion ? 0 : tick * 0.035;
      const driftY = prefersReducedMotion ? 0 : -tick * 0.025;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        // Wrap around boundary seamlessly
        let sx = (star.x + driftX + smoothMouseX * (star.isBand ? 18 : 8)) % width;
        let sy = (star.y + driftY + smoothMouseY * (star.isBand ? 18 : 8)) % height;
        if (sx < 0) sx += width;
        if (sy < 0) sy += height;

        // Natural twinkle pulsation
        const twinkle = Math.sin(tick * star.twinkleSpeed + star.twinkleOffset) * 0.35 + 0.65;
        const currentAlpha = Math.max(
          0.08,
          Math.min(1, star.baseAlpha * twinkle * (isDark ? 1 : 0.75)),
        );

        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentAlpha;
        ctx.beginPath();
        ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Draw Occasional Faint Shooting Star
      if (!prefersReducedMotion && tick - lastShootingStarTime > 380 && Math.random() < 0.02) {
        spawnShootingStar();
        lastShootingStarTime = tick;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life++;

        const progress = s.life / s.maxLife;
        const trailAlpha = (1 - progress) * (isDark ? 0.75 : 0.45);

        if (s.life >= s.maxLife) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = s.x - (s.vx / Math.hypot(s.vx, s.vy)) * s.length;
        const tailY = s.y - (s.vy / Math.hypot(s.vx, s.vy)) * s.length;

        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, s.color);
        grad.addColorStop(1, "transparent");

        ctx.strokeStyle = grad;
        ctx.globalAlpha = trailAlpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = trailAlpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animId = requestAnimationFrame(render);
    };

    // Pause when offscreen (0% GPU/CPU consumption while browsing other sections)
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
        }
      },
      { threshold: 0.02 },
    );
    const onScroll = () => {
      isVisible = window.scrollY < window.innerHeight * 1.6;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" />
    </div>
  );
}
