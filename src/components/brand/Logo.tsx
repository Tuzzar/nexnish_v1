import { Link } from "@tanstack/react-router";
import logoLight from "@/assets/brand/nexnish-logo-light.webp";
import logoDark from "@/assets/brand/nexnish-logo-dark.webp";
import { useTheme } from "@/lib/theme";

export function Logo({
  className = "",
  size,
  variant = "header",
}: {
  className?: string;
  size?: number;
  variant?: "header" | "footer";
}) {
  const { theme } = useTheme();
  const src = theme === "dark" ? logoDark : logoLight;
  const sizeClass =
    size === undefined
      ? variant === "footer"
        ? "h-9 sm:h-10"
        : "h-7 sm:h-9"
      : undefined;
  return (
    <Link to="/" aria-label="NexNish home" className={`group inline-flex items-center ${className}`}>
      <img
        src={src}
        alt="NexNish"
        className={`w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_18px_rgba(255,120,40,0.25)] ${sizeClass ?? ""}`}
        style={size !== undefined ? { height: size } : undefined}
        data-variant={variant}
      />
    </Link>
  );
}
