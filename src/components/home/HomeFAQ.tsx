import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, HelpCircle, ArrowRight, MessageSquare } from "lucide-react";
import { Section, SectionHeader } from "./Section";
import { useCms, useContact } from "@/lib/cms/context";

export function HomeFAQ() {
  const { whatsappLink } = useContact();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { faqs } = useCms();
  const [filter, setFilter] = useState<string>("All");

  const FAQS = faqs
    .filter((f) => f.placement === "home")
    .map((f) => ({ q: f.question, a: f.answer, category: f.category.trim() || "General" }));
  const tabs = ["All", ...new Set(FAQS.map((f) => f.category))];
  const filteredFaqs = FAQS.filter((item) => filter === "All" || item.category === filter);
  if (!FAQS.length) return null;

  return (
    <Section className="bg-surface/20">
      <SectionHeader eyebrow="FAQ" titleKey="section.faq.title" subKey="section.faq.sub" />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {tabs.map((cat) => (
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
          href={whatsappLink("Hi NexNish, I have a question about your services.")}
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
