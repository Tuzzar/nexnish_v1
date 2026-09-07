import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { AnimatedCounter } from "@/components/util/AnimatedCounter";

export function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden bg-hero-glow">
      {/* gradient orbs */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[image:var(--gradient-sunset)] opacity-20 blur-3xl animate-orb-drift" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-primary-glow opacity-15 blur-3xl animate-orb-drift" style={{ animationDelay: "-7s" }} />
      {/* grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pt-28 lg:px-8 lg:pb-32 lg:pt-36">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/80 px-4 py-1.5 text-xs font-semibold text-foreground shadow-soft backdrop-blur animate-fade-in-up">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {t("hero.badge")}
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl animate-fade-in-up" style={{ animationDelay: "80ms" }}>
            {t("hero.title1")}
            <br />
            <span className="gradient-text">{t("hero.title2")}</span>
            <br />
            {t("hero.title3")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg animate-fade-in-up" style={{ animationDelay: "160ms" }}>{t("hero.sub")}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-in-up" style={{ animationDelay: "240ms" }}>
            <Button asChild size="lg" className="bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow transition-transform hover:opacity-95 hover:scale-[1.03]">
              <Link to="/products">
                {t("cta.getStarted")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-border/80 bg-card/80 text-foreground transition-transform hover:scale-[1.03] hover:border-primary/40">
              <Link to="/services">{t("cta.explore")}</Link>
            </Button>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium uppercase tracking-wider text-muted-foreground animate-fade-in" style={{ animationDelay: "400ms" }}>
            <span className="font-semibold text-foreground"><AnimatedCounter value="50+" /> Products</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="200+" /> Clients</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="10" /> Free Tools</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="4.9" />★ Rated</span>
          </div>
        </div>
      </div>
    </section>
  );
}
