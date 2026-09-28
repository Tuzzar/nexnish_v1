import { Link } from "@tanstack/react-router";
import {
  Code2,
  ShieldCheck,
  Layers,
  CreditCard,
  ArrowRight,
  Zap,
  CheckCircle2,
  Lock,
  Smartphone,
  Globe2,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Section, SectionHeader } from "./Section";

export function BentoGrid() {
  return (
    <Section className="border-t border-border/60 bg-surface/30">
      <SectionHeader
        eyebrow="Ecosystem"
        titleKey="section.bento.title"
        subKey="section.bento.sub"
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Full-Stack Web Engineering (Large feature card) */}
        <SpotlightCard className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <Code2 className="h-3.5 w-3.5" /> Core Studio
              </span>
              <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                Edge Latency: 14ms
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Full-Stack Edge Engineering
            </h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed sm:text-base">
              We architect blazing-fast web applications, SaaS platforms, and bespoke digital portals using React 19, TanStack Start, and edge-native infrastructure. No legacy bloat, just razor-sharp performance.
            </p>

            {/* Interactive feature checklist */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Sub-second LCP & 99+ Core Web Vitals",
                "Full-stack Edge Server Functions & RPC",
                "Supabase Postgres with Row-Level Security",
                "Built-in Analytics & Automated SEO Indexing",
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            {/* Terminal mock preview */}
            <div className="mt-6 rounded-xl border border-border/80 bg-neutral-950 p-4 font-mono text-xs text-neutral-300 shadow-inner">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2 text-[11px] text-neutral-500">
                <span>nexnish-terminal — edge-deploy</span>
                <span className="text-emerald-400">STATUS: HEALTHY</span>
              </div>
              <div className="mt-2 space-y-1 text-[11px]">
                <p className="text-neutral-400">$ npx nexnish build --optimize-edge</p>
                <p className="text-emerald-400">✓ Compiled 48 modules in 140ms</p>
                <p className="text-sky-400">➜ Edge CDN replicated across 280+ cities worldwide</p>
                <p className="text-amber-400">★ PageSpeed Performance Index: 99/100</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">From MVP to enterprise production scale</span>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              Explore Web Services <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </SpotlightCard>

        {/* Card 2: 100% In-Browser Privacy Tools */}
        <SpotlightCard className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Privacy First
              </span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                100% Local
              </span>
            </div>

            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
              10+ Client-Side Tools
            </h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed sm:text-sm">
              Image compressor, passport photo maker, AI photo enhancer, and BD courier fraud checks. Everything executes directly inside your browser.
            </p>

            <div className="mt-5 space-y-2 rounded-xl border border-border/70 bg-surface/60 p-3.5 text-xs">
              <div className="flex items-center gap-2 text-foreground font-medium">
                <Lock className="h-3.5 w-3.5 text-primary" />
                <span>Zero Server Uploads</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Your photos, files, and text never leave your device. WebAssembly & Web Workers handle the heavy lifting safely.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/60">
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              Launch Free Tools <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </SpotlightCard>

        {/* Card 3: Digital Asset Arsenal */}
        <SpotlightCard className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                <Layers className="h-3.5 w-3.5 text-primary" /> Ready To Ship
              </span>
              <span className="text-[10px] font-semibold text-primary">Commercial License</span>
            </div>

            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
              Curated Digital Products
            </h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed sm:text-sm">
              Skip weeks of setup with battle-tested starter boilerplates, pitch deck kits, and curated prompt libraries engineered for high conversion.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-border/80 bg-surface/80 px-2.5 py-1 text-[11px] font-medium text-foreground">
                ⚡ Pitch Deck Kits
              </span>
              <span className="rounded-lg border border-border/80 bg-surface/80 px-2.5 py-1 text-[11px] font-medium text-foreground">
                🤖 100 AI Prompts
              </span>
              <span className="rounded-lg border border-border/80 bg-surface/80 px-2.5 py-1 text-[11px] font-medium text-foreground">
                💻 React 19 Starter Pro
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/60">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              Browse Digital Assets <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </SpotlightCard>

        {/* Card 4: Global & Local Checkout Infrastructure (Full width banner) */}
        <SpotlightCard className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <CreditCard className="h-3.5 w-3.5" /> Payment Architecture
              </span>
              <span className="text-xs font-medium text-muted-foreground">Unified BD & International</span>
            </div>

            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Frictionless Commerce with bKash, Nagad & Stripe
            </h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Every commerce solution built by NexNish includes automated payment verification, retry-safe webhooks, instant SMS confirmation hooks, and automatic PDF receipts.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {[
                "bKash Merchant API",
                "Nagad Gateway",
                "Rocket & Upay",
                "Stripe Global Cards",
                "Idempotent Webhooks",
                "Automated Invoicing",
              ].map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-border/80 bg-background/80 px-3 py-1 text-xs font-medium text-foreground shadow-soft"
                >
                  ✓ {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Zero checkout drop-off rate guaranteed</span>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              View Transparent Pricing <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </SpotlightCard>
      </div>
    </Section>
  );
}
