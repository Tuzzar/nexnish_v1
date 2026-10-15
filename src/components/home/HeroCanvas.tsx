import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Code2,
  Wrench,
  Focus,
  Layers,
  CheckCircle2,
  Gauge,
  ArrowRight,
  Terminal,
  Zap,
  Scissors,
  Cpu,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { ToolArtwork } from "@/components/tools/ToolArtwork";
import { SITE_URL } from "@/lib/seo/jsonld";

const SITE_HOST = new URL(SITE_URL).host;

type TabId = "engineering" | "tools" | "products";

export function HeroCanvas() {
  const [activeTab, setActiveTab] = useState<TabId>("engineering");
  const [copied, setCopied] = useState(false);
  const [slugInput, setSlugInput] = useState("Launch Modern SaaS with NexNish");

  const generatedSlug = slugInput
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const handleCopy = () => {
    navigator.clipboard?.writeText(generatedSlug);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="relative mx-auto mt-14 w-full max-w-5xl xl:max-w-6xl 2xl:max-w-[1240px] animate-fade-in-up"
      style={{ animationDelay: "320ms" }}
    >
      {/* Outer ambient glow */}
      <div className="pointer-events-none absolute -inset-1 rounded-3xl bg-[image:var(--gradient-sunset)] opacity-20 blur-2xl transition-opacity duration-500 animate-glow-pulse" />

      {/* Main glass frame */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-elevated backdrop-blur-xl">
        {/* Futuristic top edge laser sheen */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] bg-gradient-to-r from-transparent via-primary/80 to-transparent animate-shimmer-beam" />

        {/* Frame window top header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-surface/80 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-500/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            <span className="ml-2 hidden text-xs font-mono text-muted-foreground sm:inline-block">
              nexnish-studio-v2.6.sh
            </span>
          </div>

          {/* Interactive Navigation Switcher */}
          <div className="flex items-center rounded-xl border border-border/70 bg-background/80 p-1 shadow-soft">
            <button
              onClick={() => setActiveTab("engineering")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "engineering"
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Web Engineering</span>
            </button>
            <button
              onClick={() => setActiveTab("tools")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "tools"
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>10+ Free Tools</span>
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "products"
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Digital Assets</span>
            </button>
          </div>

          {/* Status badge */}
          <div className="hidden items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Edge Live · 99.9% Uptime
          </div>
        </div>

        {/* Tab 1 Content: Web Engineering */}
        {activeTab === "engineering" && (
          <div className="grid gap-6 p-6 lg:grid-cols-12 lg:gap-8 lg:p-8">
            {/* Code editor side */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-border/80 bg-neutral-950 p-4 font-mono text-xs text-neutral-300 shadow-card lg:col-span-7">
              <div className="mb-3 flex items-center justify-between border-b border-neutral-800 pb-2.5 text-neutral-400">
                <span className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-primary" />
                  src/routes/app.edge.ts
                </span>
                <span className="text-[10px] text-neutral-400">React 19 · Server Fn</span>
              </div>
              <pre className="overflow-x-auto text-[11px] sm:text-xs leading-relaxed">
                <code>
                  <span className="text-purple-400">import</span> &#123; createServerFn &#125;{" "}
                  <span className="text-purple-400">from</span>{" "}
                  <span className="text-emerald-300">"@tanstack/start"</span>;<br />
                  <span className="text-purple-400">import</span> &#123; db &#125;{" "}
                  <span className="text-purple-400">from</span>{" "}
                  <span className="text-emerald-300">"@/lib/supabase"</span>;<br />
                  <br />
                  <span className="text-neutral-400">// Ultra-fast zero-latency Edge API</span>
                  <br />
                  <span className="text-blue-400">export const</span>{" "}
                  <span className="text-amber-300">getProjectStats</span> ={" "}
                  <span className="text-blue-400">createServerFn</span>()
                  <br />
                  &nbsp;&nbsp;.<span className="text-amber-300">handler</span>(
                  <span className="text-blue-400">async</span> () =&gt; &#123;
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-purple-400">return</span> &#123;
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;status:{" "}
                  <span className="text-emerald-300">"production_ready"</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;performance:{" "}
                  <span className="text-amber-400">99</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;lcp:{" "}
                  <span className="text-emerald-300">"0.38s"</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;payments: [
                  <span className="text-emerald-300">"bKash"</span>,{" "}
                  <span className="text-emerald-300">"Stripe"</span>,{" "}
                  <span className="text-emerald-300">"Nagad"</span>],
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&#125;;
                  <br />
                  &nbsp;&nbsp;&#125;);
                </code>
              </pre>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-800 pt-3 text-[11px]">
                <span className="text-emerald-400">✓ TypeCheck Passed: 0 errors</span>
                <span className="text-neutral-400">Built in 240ms</span>
              </div>
            </div>

            {/* Metrics & Highlights */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="rounded-xl border border-border/80 bg-surface/60 p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gauge className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Google PageSpeed Audit
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Grade A+
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border/60 bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">Mobile Performance</p>
                    <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      99<span className="text-sm font-normal text-muted-foreground">/100</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">Largest Contentful Paint</p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">
                      0.3<span className="text-sm font-normal text-muted-foreground">s</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">SEO Indexability</p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">
                      100<span className="text-sm font-normal text-muted-foreground">%</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">Cumulative Layout Shift</p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">0.00</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span>Custom Web Architecture (No slow multi-plugin bloat)</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span>Integrated local & international checkout gateways</span>
                </div>
              </div>

              <Link
                to="/services"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-glow transition-all hover:scale-[1.02]"
              >
                Explore Web Engineering Services
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Tab 2 Content: 10+ Free Tools Playground */}
        {activeTab === "tools" && (
          <div className="grid gap-6 p-6 lg:grid-cols-12 lg:gap-8 lg:p-8">
            <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface/50 p-5 shadow-card lg:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                    <Zap className="h-4 w-4" /> Live Interactive Playground
                  </span>
                  <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    100% Client-Side Private
                  </span>
                </div>

                <div className="mt-4">
                  <label className="text-xs font-semibold text-foreground">
                    Test Live: Instant URL Slug Generator
                  </label>
                  <input
                    type="text"
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    placeholder="Type any article or product title..."
                    className="mt-1.5 w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground outline-none focus:border-primary transition-colors"
                  />
                </div>

                <div className="mt-4 rounded-lg border border-border/80 bg-background/80 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Clean SEO URL Output:
                    </p>
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 rounded bg-accent px-2 py-0.5 text-[10px] font-semibold text-foreground hover:text-primary transition-colors"
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="mt-1.5 font-mono text-xs font-semibold text-primary break-all">
                    {SITE_HOST}/{generatedSlug || "your-slug-here"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <span className="text-xs text-muted-foreground">
                  + 8 more instant utilities: Image Compressor, BG Remover, QR Generator, Color
                  Palette...
                </span>
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  View All 12 Free Tools <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Quick Tool Showcase Grid with Digital Art */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                {
                  title: "Invoice Generator",
                  desc: "PDF invoices with auto calculation",
                  to: "/tools/invoice-generator",
                  slug: "invoice-generator",
                },
                {
                  title: "Signature Pad",
                  desc: "Transparent digital signatures",
                  to: "/tools/signature-pad",
                  slug: "signature-pad",
                },
                {
                  title: "PDF Merger",
                  desc: "Combine & split PDFs offline",
                  to: "/tools/pdf-tools",
                  slug: "pdf-tools",
                },
                {
                  title: "Photo Enhancer",
                  desc: "Sharpen & upscale low-res photos",
                  to: "/tools/photo-enhancer",
                  slug: "photo-enhancer",
                },
              ].map((tool) => (
                <Link
                  key={tool.title}
                  to={tool.to}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card transition-all hover:border-primary/50 hover:shadow-soft"
                >
                  <ToolArtwork slug={tool.slug} className="!h-24" />
                  <div className="p-3">
                    <p className="font-display text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                      {tool.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-1">
                      {tool.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3 Content: Curated Digital Products */}
        {activeTab === "products" && (
          <div className="grid gap-4 p-6 sm:grid-cols-3 lg:p-8">
            {[
              {
                title: "Startup Pitch Deck Kit",
                category: "Templates",
                price: "৳ 4,500",
                features: [
                  "20+ Investor-Ready Slides",
                  "Figma & PPT Files",
                  "Pitch Script Included",
                ],
                badge: "Bestseller",
              },
              {
                title: "100 AI Prompt Library",
                category: "AI Prompts",
                price: "৳ 2,490",
                features: [
                  "ChatGPT & Claude Optimized",
                  "Marketing, Code & Copy",
                  "Weekly New Updates",
                ],
                badge: "Hot Deal",
              },
              {
                title: "React Boilerplate Pro",
                category: "Full-Stack Script",
                price: "৳ 5,900",
                features: [
                  "TanStack Router + Vite",
                  "Supabase Auth & DB Ready",
                  "Tailwind v4 UI Kit",
                ],
                badge: "Featured",
              },
            ].map((prod) => (
              <div
                key={prod.title}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface/50 p-5 shadow-card transition-all hover:border-primary/40 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      {prod.category}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      {prod.badge}
                    </span>
                  </div>
                  <h4 className="mt-2 font-display text-base font-semibold text-foreground">
                    {prod.title}
                  </h4>
                  <p className="mt-2 gradient-text font-display text-xl font-bold">{prod.price}</p>
                  <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    {prod.features.map((f) => (
                      <li key={f} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/products"
                  className="mt-5 inline-flex items-center justify-center gap-1 rounded-lg border border-border/80 bg-card py-2 text-xs font-semibold text-foreground hover:border-primary/50 hover:text-primary transition-all"
                >
                  View Details & Download
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
