import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, HelpCircle, ArrowRight, MessageSquare } from "lucide-react";
import { Section, SectionHeader } from "./Section";

interface FAQItem {
  q: string;
  a: string;
  category: "Services" | "Pricing" | "Tools";
}

const FAQS: FAQItem[] = [
  {
    q: "How fast can NexNish build and launch my website or SaaS?",
    a: "Standard landing pages take 3–5 business days, business websites take 7–10 days, and custom full-stack web applications take 2–3 weeks. Because we build on modern, modular architectures (React 19 + TanStack), we ship 3x faster than traditional agencies without cutting corners.",
    category: "Services",
  },
  {
    q: "Do I get 100% full ownership of the code and design files?",
    a: "Yes, absolutely. Upon final project sign-off, we transfer the complete GitHub repository, Figma design tokens, and production environment access to you. There are zero proprietary lock-ins or hidden recurring license fees.",
    category: "Services",
  },
  {
    q: "Can you integrate local Bangladeshi payment gateways like bKash, Nagad, and Rocket?",
    a: "Yes! We specialize in unified checkouts that support both local Bangladeshi payment methods (bKash Merchant API, Nagad Gateway, Rocket, Upay) as well as global cards via Stripe. All integrations include automated webhook callbacks, idempotent order writes, and instant confirmation SMS hooks.",
    category: "Pricing",
  },
  {
    q: "What kind of support is included after the project is launched?",
    a: "Every project includes a 30-day dedicated post-launch support period where any unexpected bugs, alignment issues, or deployment questions are resolved free of charge. We also provide optional monthly maintenance plans for ongoing feature roadmaps.",
    category: "Pricing",
  },
  {
    q: "How do your free browser tools guarantee 100% privacy?",
    a: "All of our free tools (Image Compressor, Passport Photo Maker, AI Photo Enhancer, QR Generator, Slug Generator, etc.) run entirely on your device via client-side WebAssembly, Canvas API, and Web Workers. Zero bytes of your photos or text are ever uploaded to our servers.",
    category: "Tools",
  },
  {
    q: "Can I start with a simple landing page and upgrade to e-commerce later?",
    a: "Yes. Our codebase architecture is completely modular. You can launch with a lean marketing landing page today, and seamlessly plug in an online catalog, user accounts, and payment checkouts whenever your business is ready.",
    category: "Services",
  },
];

export function HomeFAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [filter, setFilter] = useState<"All" | "Services" | "Pricing" | "Tools">("All");

  const filteredFaqs = FAQS.filter(
    (item) => filter === "All" || item.category === filter
  );

  return (
    <Section className="border-t border-border/60 bg-surface/20">
      <SectionHeader
        eyebrow="FAQ"
        titleKey="section.faq.title"
        subKey="section.faq.sub"
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {(["All", "Services", "Pricing", "Tools"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              filter === cat
                ? "bg-primary text-primary-foreground shadow-glow"
                : "border border-border/80 bg-card text-muted-foreground hover:text-foreground hover:border-primary/40"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-3xl space-y-3">
        {filteredFaqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq.q}
              className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft transition-colors"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors sm:text-base"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-border/60 px-5 pb-5 pt-3">
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <span>Still have a question?</span>
        <a
          href="https://wa.me/8801977759888?text=Hi%20NexNish,%20I%20have%20a%20question%20about%20your%20services."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Chat directly on WhatsApp
        </a>
      </div>
    </Section>
  );
}
