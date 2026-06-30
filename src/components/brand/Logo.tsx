import { Link } from "@tanstack/react-router";
import logoLight from "@/assets/brand/nexnish-logo-light.webp";
import logoDark from "@/assets/brand/nexnish-logo-dark.webp";
import { useTheme } from "@/lib/theme";

export function Logo({
  className = "",
  size = 44,
  variant = "header",
}: {
  className?: string;
  size?: number;
  variant?: "header" | "footer";
}) {
  const { theme } = useTheme();
  const src = theme === "dark" ? logoDark : logoLight;
  return (
    <Link to="/" aria-label="NexNish home" className={`group inline-flex items-center ${className}`}>
      <img
        src={src}
        alt="NexNish"
        className="w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_18px_rgba(255,120,40,0.25)]"
        style={{ height: size }}
        data-variant={variant}
      />
    </Link>
  );
}
