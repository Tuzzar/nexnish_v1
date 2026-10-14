import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  Send,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "./Section";
import { useContact } from "@/lib/cms/context";

interface ProjectType {
  id: string;
  name: string;
  desc: string;
  basePrice: number;
  baseDays: number;
}

interface Addon {
  id: string;
  name: string;
  price: number;
  extraDays: number;
}

const PROJECT_TYPES: ProjectType[] = [
  {
    id: "landing",
    name: "High-Converting Landing Page",
    desc: "Single page optimized for conversions, marketing campaigns, or product launches.",
    basePrice: 18500,
    baseDays: 4,
  },
  {
    id: "business",
    name: "Business Multi-Page Website",
    desc: "Up to 6 pages with responsive UI, brand identity, service showcases, and CMS.",
    basePrice: 38000,
    baseDays: 9,
  },
  {
    id: "ecommerce",
    name: "Custom E-Commerce Store",
    desc: "Full online store with catalog, cart, checkout, order tracker, and inventory sync.",
    basePrice: 58000,
    baseDays: 14,
  },
  {
    id: "saas",
    name: "Custom SaaS / Web Application",
    desc: "Complex interactive dashboard, user authentication, role management, and database.",
    basePrice: 95000,
    baseDays: 21,
  },
];

const ADDONS: Addon[] = [
  { id: "payments", name: "bKash, Nagad & Stripe Gateway", price: 8000, extraDays: 2 },
  { id: "cms", name: "Custom CMS & Markdown Blog", price: 7000, extraDays: 2 },
  { id: "ai", name: "AI Features / Custom Chatbot", price: 15000, extraDays: 3 },
  { id: "seo", name: "Advanced Technical SEO & Schema", price: 6500, extraDays: 1 },
  { id: "branding", name: "Full UI Kit & Brand Styleguide", price: 12000, extraDays: 2 },
  { id: "rush", name: "Express Rush Priority Delivery", price: 10000, extraDays: -3 },
];

export function ProjectEstimator() {
  const { whatsappLink } = useContact();
  const [selectedType, setSelectedType] = useState<ProjectType>(PROJECT_TYPES[1]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["payments", "seo"]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Calculations
  const addonsTotal = selectedAddons.reduce((sum, id) => {
    const addon = ADDONS.find((a) => a.id === id);
    return sum + (addon ? addon.price : 0);
  }, 0);

  const estimatedTotal = selectedType.basePrice + addonsTotal;

  const extraDays = selectedAddons.reduce((sum, id) => {
    const addon = ADDONS.find((a) => a.id === id);
    return sum + (addon ? addon.extraDays : 0);
  }, 0);

  const calculatedDays = Math.max(3, selectedType.baseDays + extraDays);

  const formatDays = (days: number) => {
    if (days <= 5) return `${days}–${days + 2} Business Days`;
    const weeks = Math.round(days / 7);
    return `${weeks}–${weeks + 1} Weeks`;
  };

  // WhatsApp pre-formatted URL
  const selectedAddonNames = selectedAddons
    .map((id) => ADDONS.find((a) => a.id === id)?.name)
    .filter(Boolean)
    .join(", ");

  const messageText = `Hi NexNish, I calculated a project scope on your website:
• Project: ${selectedType.name}
• Add-ons: ${selectedAddonNames || "None"}
• Estimated Budget: ৳ ${estimatedTotal.toLocaleString()}
• Estimated Timeframe: ${formatDays(calculatedDays)}

I would like to discuss and get a formal proposal.`;

  const whatsappUrl = whatsappLink(messageText);

  return (
    <Section className="bg-surface/20">
      <SectionHeader
        eyebrow="Interactive Calculator"
        titleKey="section.estimator.title"
        subKey="section.estimator.sub"
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Scope Selection (7 cols) */}
        <div className="space-y-8 lg:col-span-7">
          {/* Step 1: Select Type */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                1
              </span>
              <span>Choose your project architecture</span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PROJECT_TYPES.map((type) => {
                const isSelected = selectedType.id === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-glow ring-2 ring-primary/40"
                        : "border-border/80 bg-card hover:border-primary/40 hover:bg-surface-elevated"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-foreground">
                          {type.name}
                        </span>
                        {isSelected && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                        {type.desc}
                      </p>
                    </div>
                    <p className="mt-3 font-mono text-xs font-semibold text-primary">
                      From ৳ {type.basePrice.toLocaleString()}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Addons */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                2
              </span>
              <span>Select capabilities & features (Optional)</span>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {ADDONS.map((addon) => {
                const isChecked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                      isChecked
                        ? "border-primary bg-card text-foreground shadow-soft ring-1 ring-primary/40"
                        : "border-border/80 bg-card/60 text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`grid h-4 w-4 place-items-center rounded border transition-colors ${
                          isChecked
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background"
                        }`}
                      >
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-medium">{addon.name}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-foreground/90">
                      +৳ {addon.price.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Estimate Card (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-primary/40 bg-gradient-to-b from-card via-card to-surface-elevated p-6 shadow-elevated sm:p-8">
            <div className="flex items-center justify-between border-b border-border/70 pb-4">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" />
                <span className="font-display text-base font-semibold text-foreground">
                  Scope Summary
                </span>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                Instant Quote
              </span>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{selectedType.name}</span>
                <span className="font-mono font-semibold text-foreground">
                  ৳ {selectedType.basePrice.toLocaleString()}
                </span>
              </div>

              {selectedAddons.map((id) => {
                const addon = ADDONS.find((a) => a.id === id);
                if (!addon) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between text-xs text-muted-foreground"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="text-primary">+</span> {addon.name}
                    </span>
                    <span className="font-mono text-foreground">
                      ৳ {addon.price.toLocaleString()}
                    </span>
                  </div>
                );
              })}

              <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Estimated Timeline
                </span>
                <span className="font-semibold text-foreground">{formatDays(calculatedDays)}</span>
              </div>
            </div>

            {/* Total Price Display */}
            <div className="mt-6 rounded-2xl border border-border/80 bg-background/80 p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Estimated Investment (BDT)
              </p>
              <p className="mt-1 gradient-text font-display text-4xl font-bold">
                ৳ {estimatedTotal.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Transparent fixed pricing · No surprise billings
              </p>
            </div>

            {/* Included Guarantees */}
            <div className="mt-5 space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>30-Day Free Post-Launch Bug Fixing & Support</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>100% Full Source Code Ownership & GitHub Access</span>
              </div>
            </div>

            {/* Direct Call To Actions */}
            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-soft transition-all hover:bg-emerald-500 hover:scale-[1.02]"
              >
                <MessageSquare className="h-4 w-4" />
                Inquire via WhatsApp with Scope
              </a>

              <Button asChild variant="outline" className="w-full text-xs font-semibold">
                <Link to="/contact">
                  Send Inquiry via Email Form <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
