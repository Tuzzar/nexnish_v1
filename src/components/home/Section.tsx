import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n, type TKey } from "@/lib/i18n";

export function SectionHeader({
  eyebrow,
  titleKey,
  subKey,
  to,
}: {
  eyebrow?: string;
  titleKey: TKey;
  subKey: TKey;
  to?: string;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-12 flex flex-col gap-4 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary shadow-soft backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          {t(titleKey)}
        </h2>
        <p className="mt-3.5 text-base text-muted-foreground sm:text-lg leading-relaxed">
          {t(subKey)}
        </p>
      </div>
      {to && (
        <Link
          to={to}
          className="group inline-flex items-center gap-1.5 self-start rounded-full border border-border/70 bg-card px-4 py-2 text-sm font-semibold text-primary shadow-soft transition-all hover:border-primary/50 hover:shadow-glow hover:-translate-y-0.5"
        >
          <span>{t("cta.viewAll")}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}

export function Section({
  children,
  className = "",
  containerClassName = "",
  id,
  withAmbientGlow = false,
}: {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
  withAmbientGlow?: boolean;
}) {
  return (
    <section id={id} className={`relative w-full overflow-hidden ${className}`}>
      {withAmbientGlow && (
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-80 w-3/4 max-w-5xl rounded-full bg-[image:var(--gradient-sunset)] opacity-[0.08] blur-3xl animate-orb-drift" />
      )}
      <div
        className={`mx-auto max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8 xl:px-12 ${containerClassName}`}
      >
        {children}
      </div>
    </section>
  );
}
