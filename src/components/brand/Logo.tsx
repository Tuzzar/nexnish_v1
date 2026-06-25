import { Link } from "@tanstack/react-router";
import headerLogo from "@/assets/nexnish-logo-v2.webp.asset.json";
import footerLogo from "@/assets/nexnish-logo-footer.webp.asset.json";

export function Logo({
  className = "",
  size = 40,
  variant = "header",
}: {
  className?: string;
  size?: number;
  variant?: "header" | "footer";
}) {
  const asset = variant === "footer" ? footerLogo : headerLogo;
  return (
    <Link to="/" aria-label="NexNish home" className={`group inline-flex items-center ${className}`}>
      <img
        src={asset.url}
        alt="NexNish"
        className="w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_18px_rgba(255,120,40,0.35)]"
        style={{ height: size }}
      />
    </Link>
  );
}
