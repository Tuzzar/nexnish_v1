import { Link } from "@tanstack/react-router";
// @ts-expect-error - vite-imagetools query
import logoLight from "@/assets/brand/nexnish-logo-light.webp?as=picture&format=avif;webp";
// @ts-expect-error - vite-imagetools query
import logoDark from "@/assets/brand/nexnish-logo-dark.webp?as=picture&format=avif;webp";
import { useTheme } from "@/lib/theme";

type Picture = {
  sources: Record<string, string>;
  img: { src: string; w: number; h: number };
};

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
  const pic = (theme === "dark" ? logoDark : logoLight) as unknown as Picture;
  const sizeClass =
    size === undefined
      ? variant === "footer"
        ? "h-9 sm:h-10"
        : "h-7 sm:h-9"
      : undefined;
  return (
    <Link to="/" aria-label="NexNish home" className={`group inline-flex items-center ${className}`}>
      <picture>
        {Object.entries(pic.sources).map(([type, srcset]) => (
          <source key={type} type={`image/${type}`} srcSet={srcset} />
        ))}
        <img
          src={pic.img.src}
          width={pic.img.w}
          height={pic.img.h}
          alt="NexNish"
          decoding="async"
          fetchPriority={variant === "header" ? "high" : "low"}
          loading={variant === "header" ? "eager" : "lazy"}
          className={`w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_18px_rgba(255,120,40,0.25)] ${sizeClass ?? ""}`}
          style={size !== undefined ? { height: size } : undefined}
          data-variant={variant}
        />
      </picture>
    </Link>
  );
}
