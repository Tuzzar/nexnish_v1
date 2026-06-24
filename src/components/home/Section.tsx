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
    <div className="mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-primary">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t(titleKey)}</h2>
        <p className="mt-3 text-muted-foreground">{t(subKey)}</p>
      </div>
      {to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1 self-start text-sm font-semibold text-primary hover:text-primary-glow"
        >
          {t("cta.viewAll")} <ArrowUpRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 ${className}`}>{children}</section>
  );
}
