import { useState } from "react";
import { Compass, Layout, Code2, Rocket, CheckCircle2, ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "./Section";
import { useContact } from "@/lib/cms/context";

interface Step {
  step: string;
  title: string;
  tagline: string;
  icon: typeof Compass;
  duration: string;
  deliverables: string[];
  description: string;
}

const STEPS: Step[] = [
  {
    step: "01",
    title: "Discovery & Blueprint",
    tagline: "Architecture, User Flow & Tech Strategy",
    icon: Compass,
    duration: "Days 1–3",
    deliverables: [
      "Technical architecture specification",
      "Database schema & API endpoints plan",
      "User conversion journey wireframes",
      "Exact fixed scope & delivery schedule",
    ],
    description:
      "We dive deep into your target audience, business model, and functional needs. We establish a clear, non-negotiable roadmap before writing a single line of code.",
  },
  {
    step: "02",
    title: "High-Fidelity UI/UX",
    tagline: "Design Tokens & Interactive Prototype",
    icon: Layout,
    duration: "Days 4–7",
    deliverables: [
      "Figma interactive clickable prototype",
      "Design tokens (colors, typography, spacing)",
      "Mobile, tablet & desktop layout states",
      "Client revision & approval sign-off",
    ],
    description:
      "We craft an unmistakable, high-end visual design system tailored to your brand. You test the interactive prototype on your own phone before engineering begins.",
  },
  {
    step: "03",
    title: "Full-Stack Edge Build",
    tagline: "React 19, TanStack & Supabase Engineering",
    icon: Code2,
    duration: "Days 8–12",
    deliverables: [
      "Zero-latency edge server functions",
      "bKash, Nagad & Stripe payment webhooks",
      "Supabase database with row-level security",
      "Automated Lighthouse 95+ performance check",
    ],
    description:
      "We engineer clean, modular TypeScript code with strict linting and type safety. Everything is tuned for instant loading, robust database transactions, and bank-grade security.",
  },
  {
    step: "04",
    title: "QA, SEO & Launch",
    tagline: "Zero-Downtime Deployment & Handover",
    icon: Rocket,
    duration: "Days 13–15",
    deliverables: [
      "Full GitHub repository transfer",
      "Google Search Console & Schema JSON-LD",
      "Edge CDN domain routing & SSL certificate",
      "30-day dedicated post-launch support window",
    ],
    description:
      "We rigorously test every form, button, and payment flow on multiple devices. Once launched, you receive 100% repository ownership and free ongoing bug support.",
  },
];

export function WorkflowTimeline() {
  const { whatsappLink } = useContact();
  const [activeIdx, setActiveIdx] = useState(0);
  const currentStep = STEPS[activeIdx];
  const Icon = currentStep.icon;

  return (
    <Section className="bg-surface/20">
      <SectionHeader
        eyebrow="Process"
        titleKey="section.workflow.title"
        subKey="section.workflow.sub"
      />

      {/* Step Selector Pills */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STEPS.map((s, idx) => {
          const StepIcon = s.icon;
          const isActive = idx === activeIdx;
          return (
            <button
              key={s.step}
              onClick={() => setActiveIdx(idx)}
              className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? "border-primary bg-primary/10 shadow-glow ring-2 ring-primary/40"
                  : "border-border/80 bg-card hover:border-primary/40 hover:bg-surface-elevated"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">{s.step}</span>
                <span className="text-[10px] font-medium text-muted-foreground">{s.duration}</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <StepIcon
                  className={`h-4 w-4 transition-colors ${
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  }`}
                />
                <span className="font-display text-sm font-semibold text-foreground">
                  {s.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Step Detailed Card */}
      <div className="mt-8 rounded-3xl border border-border/80 bg-card p-6 shadow-elevated sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shadow-soft">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                  Stage {currentStep.step} · {currentStep.duration}
                </span>
                <h3 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {currentStep.title}
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm text-muted-foreground leading-relaxed sm:text-base">
              {currentStep.description}
            </p>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                Key Deliverables in this Stage:
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {currentStep.deliverables.map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-foreground/90">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-primary/30 bg-surface/60 p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Next-Gen Efficiency
              </span>
              <p className="mt-2 font-display text-lg font-bold text-foreground">
                Predictable sprints. Zero surprises.
              </p>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                By maintaining a structured pipeline, we deliver full-scale production web
                applications in days rather than the typical 3-month agency delay.
              </p>
              <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                <span className="text-xs font-semibold text-foreground">
                  Ready to start Stage 01?
                </span>
                <a
                  href={whatsappLink(
                    "Hi NexNish, I'd like to discuss Stage 01 Discovery for my project.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  Book Discovery Call <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
