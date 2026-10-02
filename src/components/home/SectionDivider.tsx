import type { ReactNode } from "react";

interface SectionDividerProps {
  label?: string;
  badgeIcon?: ReactNode;
  variant?: "beam" | "glow" | "minimal";
  className?: string;
}

export function SectionDivider({
  label,
  badgeIcon,
  variant = "beam",
  className = "",
}: SectionDividerProps) {
  return (
    <div
      className={`relative w-full overflow-hidden flex items-center justify-center py-3 sm:py-5 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Cinematic Ambient Glow Behind */}
      {variant !== "minimal" && (
        <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 h-16 w-3/4 max-w-3xl rounded-full bg-primary/15 blur-2xl dark:bg-primary/20 animate-glow-pulse" />
      )}

      {/* Edge-to-Edge Static Base Line */}
      <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-border/90 to-transparent" />

      {/* Animated Traveling Laser Beam Sheen */}
      {variant === "beam" && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 overflow-hidden">
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-primary/80 to-transparent animate-shimmer-beam" />
        </div>
      )}

      {/* Pulsing Center Highlight Line */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[1.5px] w-48 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-primary-glow to-transparent opacity-70 animate-beam-pulse" />

      {/* Center Decorative Node / Badge */}
      {label ? (
        <div className="group relative z-10 flex items-center gap-2 rounded-full border border-border/80 bg-background/95 px-3.5 py-1 text-[11px] font-mono font-medium tracking-widest text-muted-foreground shadow-sm backdrop-blur-md transition-colors hover:border-primary/50 hover:text-foreground">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          {badgeIcon && <span className="text-primary">{badgeIcon}</span>}
          <span>{label}</span>
        </div>
      ) : (
        <div className="relative z-10 flex items-center justify-center">
          <div className="h-2 w-2 rotate-45 rounded-[2px] border border-primary/50 bg-background shadow-glow" />
        </div>
      )}
    </div>
  );
}
