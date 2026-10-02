import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { AnimatedCounter } from "@/components/util/AnimatedCounter";
import { HeroCanvas } from "@/components/home/HeroCanvas";
import { CosmicGalaxy } from "@/components/home/CosmicGalaxy";

export function Hero() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let ticking = false;

    const updateBg = () => {
      if (!sectionRef.current || !bgRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;

      // If the hero section has scrolled completely out of view above
      if (rect.bottom <= 0) {
        bgRef.current.style.opacity = "0";
        bgRef.current.style.visibility = "hidden";
        ticking = false;
        return;
      }

      bgRef.current.style.visibility = "visible";

      // When the bottom of the hero section is exiting the viewport, fade out smoothly
      if (rect.bottom < vh) {
        const progress = Math.max(0, rect.bottom / vh);
        bgRef.current.style.opacity = progress.toFixed(3);
      } else {
        bgRef.current.style.opacity = "1";
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateBg);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateBg();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[92vh] flex flex-col justify-center"
    >
      {/* Fixed Hero Background Layer — does NOT scroll with page, stays firmly in place while content scrolls */}
      <div
        ref={bgRef}
        className="pointer-events-none fixed inset-0 z-0 h-screen w-full overflow-hidden bg-hero-glow transition-opacity duration-150 ease-out"
        aria-hidden="true"
      >
        {/* Real Milky Way Cosmic Starfield Simulation */}
        <CosmicGalaxy className="z-0" />

        {/* Soft Text-Protection Vignette (Ensures 100% Text Legibility Behind Headline) */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-radial-[at_50%_32%] from-background/75 via-background/35 to-transparent dark:from-background/65 dark:via-background/25 dark:to-transparent" />

        {/* Top subtle laser beam */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        {/* Subtle Grid pattern with smooth radial fade */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.03] dark:opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8 xl:px-12 lg:pb-28 lg:pt-36">
        <div className="mx-auto max-w-3xl text-center">
          <Link
            to="/tools"
            className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/85 px-4 py-1.5 text-xs font-semibold text-foreground shadow-soft backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-glow animate-fade-in-up"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span>{t("hero.badge")}</span>
            <ArrowRight className="h-3 w-3 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl animate-fade-in-up drop-shadow-[0_2px_12px_rgba(0,0,0,0.15)] dark:drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]" style={{ animationDelay: "80ms" }}>
            {t("hero.title1")}
            <br />
            <span className="gradient-text">{t("hero.title2")}</span>
            <br />
            {t("hero.title3")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg animate-fade-in-up drop-shadow-sm" style={{ animationDelay: "160ms" }}>{t("hero.sub")}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-in-up" style={{ animationDelay: "240ms" }}>
            <Button asChild size="lg" className="btn-shine bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow transition-transform hover:opacity-95 hover:scale-[1.03]">
              <Link to="/products">
                {t("cta.getStarted")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-border/80 bg-card/80 text-foreground transition-transform hover:scale-[1.03] hover:border-primary/40">
              <Link to="/services">{t("cta.explore")}</Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium uppercase tracking-wider text-muted-foreground animate-fade-in" style={{ animationDelay: "320ms" }}>
            <span className="font-semibold text-foreground"><AnimatedCounter value="50+" /> Products</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="200+" /> Clients</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="10" /> Free Tools</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="font-semibold text-foreground"><AnimatedCounter value="4.9" />★ Rated</span>
          </div>
        </div>

        {/* Hero Interactive Showcase Canvas */}
        <HeroCanvas />

        {/* Interactive Scroll-Down Cue */}
        <div className="mt-14 flex flex-col items-center justify-center animate-fade-in" style={{ animationDelay: "450ms" }}>
          <button
            type="button"
            onClick={() => {
              const lenis = (window as unknown as { lenis?: { scrollTo: (target: number) => void } }).lenis;
              if (lenis) {
                lenis.scrollTo(window.innerHeight * 0.92);
              } else {
                window.scrollTo({ top: window.innerHeight * 0.92, behavior: "smooth" });
              }
            }}
            className="group flex flex-col items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground/80 transition-colors hover:text-foreground"
            aria-label="Scroll down to explore"
          >
            <span className="text-[11px] font-medium tracking-[0.25em]">Scroll to explore</span>
            <div className="relative flex h-8 w-5 justify-center rounded-full border border-border/80 bg-surface/60 p-1 backdrop-blur-md transition-all group-hover:border-primary/60 group-hover:shadow-glow">
              <span className="h-1.5 w-1 rounded-full bg-primary animate-bounce" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
