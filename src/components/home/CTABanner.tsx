import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function CTABanner() {
  const { t } = useI18n();
  return (
    <section className="relative w-full overflow-hidden px-4 pb-28 pt-8 sm:px-6 lg:px-8 xl:px-12">
      {/* Ambient background glow orb */}
      <div className="pointer-events-none absolute -bottom-20 left-1/2 -translate-x-1/2 h-72 w-3/4 max-w-4xl rounded-full bg-[image:var(--gradient-sunset)] opacity-25 blur-3xl animate-glow-pulse" />

      <div className="relative mx-auto max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px]">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-[image:var(--gradient-sunset)] p-10 text-white shadow-elevated sm:p-16 lg:p-20">
          {/* Laser sheen line on top edge */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shimmer-beam" />

          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white, transparent 40%), radial-gradient(circle at 80% 80%, white, transparent 40%)",
            }}
          />
          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                Let's Build Something Iconic
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {t("cta.banner.title")}
              </h2>
              <p className="mt-3.5 text-white/90 text-base leading-relaxed sm:text-lg">
                {t("cta.banner.sub")}
              </p>
            </div>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="btn-shine shrink-0 bg-white text-neutral-950 hover:bg-neutral-100 shadow-elevated font-bold px-8 py-6 text-base transition-transform hover:scale-105"
            >
              <Link to="/contact">
                {t("cta.contactUs")} <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
