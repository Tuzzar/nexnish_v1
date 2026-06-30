export function Spinner({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 40 40" width={size} height={size} className="nn-spin">
        <defs>
          <linearGradient id="nn-spin-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.74 0.19 50)" />
            <stop offset="100%" stopColor="oklch(0.8 0.17 65)" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          stroke="url(#nn-spin-grad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="60 100"
        />
      </svg>
    </span>
  );
}
