import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function CTABanner() {
  const { t } = useI18n();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-[image:var(--gradient-sunset)] p-10 text-white shadow-elevated sm:p-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white, transparent 40%), radial-gradient(circle at 80% 80%, white, transparent 40%)",
          }}
        />
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{t("cta.banner.title")}</h2>
            <p className="mt-2 text-white/90 text-base leading-relaxed">{t("cta.banner.sub")}</p>
          </div>
          <Button asChild size="lg" variant="secondary" className="shrink-0 bg-white text-neutral-950 hover:bg-neutral-100 shadow-soft font-bold">
            <Link to="/contact">
              {t("cta.contactUs")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
