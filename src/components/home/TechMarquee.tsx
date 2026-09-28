import {
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  ShieldCheck,
  Palette,
  Terminal,
  Zap,
  Boxes,
  Workflow,
  CreditCard,
} from "lucide-react";

interface TechItem {
  name: string;
  category: string;
  icon: typeof Code2;
}

const TECHNOLOGIES: TechItem[] = [
  { name: "React 19", category: "Frontend Engine", icon: Code2 },
  { name: "TanStack Start", category: "Full-Stack Framework", icon: Layers },
  { name: "TypeScript", category: "Type Safety", icon: Terminal },
  { name: "Tailwind CSS v4", category: "Design System", icon: Palette },
  { name: "Supabase & Postgres", category: "Edge Database", icon: Database },
  { name: "Cloudflare Edge", category: "Global CDN", icon: Globe },
  { name: "Vite 8", category: "Instant Build", icon: Zap },
  { name: "bKash & Stripe", category: "Unified Checkout", icon: CreditCard },
  { name: "ONNX & WebAI", category: "Client-Side AI", icon: Cpu },
  { name: "REST & RPC", category: "Zero-Latency API", icon: Workflow },
  { name: "Figma to Code", category: "Pixel Perfection", icon: Boxes },
  { name: "Enterprise Security", category: "Privacy First", icon: ShieldCheck },
];

export function TechMarquee() {
  return (
    <section className="relative w-full overflow-hidden border-y border-border/70 bg-surface/30 py-5 backdrop-blur-xs">
      {/* Edge gradient masks for seamless fade */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent" />

      <div className="mb-2 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/80">
          Engineered With Modern Industry Standards
        </p>
      </div>

      <div className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused] py-1">
        {/* Double array for seamless infinite looping */}
        {[...TECHNOLOGIES, ...TECHNOLOGIES].map((tech, idx) => {
          const Icon = tech.icon;
          return (
            <div
              key={`${tech.name}-${idx}`}
              className="group flex items-center gap-3 rounded-full border border-border/60 bg-card/70 px-4 py-2 text-xs shadow-soft transition-all hover:border-primary/50 hover:bg-card hover:scale-105"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-accent/80 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="flex flex-col">
                <span className="font-semibold text-foreground tracking-tight">{tech.name}</span>
                <span className="text-[10px] text-muted-foreground">{tech.category}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
