import { Link } from "@tanstack/react-router";
import { useTheme } from "@/lib/theme";
import logoHorizontalColor from "@/assets/brand/nexnish-horizontal-color.svg";
import logoHorizontalWhiteText from "@/assets/brand/nexnish-horizontal-white-text.svg";
import logoTaglineColor from "@/assets/brand/nexnish-horizontal-tagline-color.svg";
import logoTaglineWhiteText from "@/assets/brand/nexnish-horizontal-tagline-white-text.svg";
import logoIconColor from "@/assets/brand/nexnish-icon-color.svg";
import logoIconWhiteText from "@/assets/brand/nexnish-icon-white-text.svg";

export function Logo({
  className = "",
  size,
  variant = "header",
}: {
  className?: string;
  size?: number;
  variant?: "header" | "footer" | "icon";
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  let src = isDark ? logoHorizontalWhiteText : logoHorizontalColor;
  let heightClass = "h-7 sm:h-8";

  if (variant === "footer") {
    src = isDark ? logoTaglineWhiteText : logoTaglineColor;
    heightClass = "h-8 sm:h-9";
  } else if (variant === "icon") {
    src = isDark ? logoIconWhiteText : logoIconColor;
    heightClass = "h-7 w-7";
  }

  const height = size ?? (variant === "footer" ? 36 : 30);

  return (
    <Link
      to="/"
      aria-label="NexNish home"
      className={`group inline-flex items-center ${className}`}
    >
      <img
        src={src}
        alt="NexNish"
        height={height}
        width={variant === "icon" ? height : Math.round((height * 765) / 240)}
        decoding="async"
        fetchPriority={variant === "header" ? "high" : "low"}
        loading={variant === "header" ? "eager" : "lazy"}
        className={`w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_2px_14px_rgba(242,106,31,0.22)] ${
          size !== undefined ? "" : heightClass
        }`}
        style={size !== undefined ? { height: size } : undefined}
        data-variant={variant}
      />
    </Link>
  );
}
