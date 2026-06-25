import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/nexnish-logo.png.asset.json";

export function Logo({ className = "", size = 40 }: { className?: string; size?: number }) {
  return (
    <Link to="/" aria-label="NexNish home" className={`group inline-flex items-center ${className}`}>
      <img
        src={logoAsset.url}
        alt="NexNish"
        width={size}
        height={size}
        className="h-10 w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_18px_rgba(255,120,40,0.35)]"
        style={{ height: size }}
      />
    </Link>
  );
}
