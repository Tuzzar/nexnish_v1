import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

type Cta = { eyebrow: string; title: string; desc: string; to: string; label: string };

// Keyword → next step. First match wins; order from most to least specific.
const RULES: { match: RegExp; cta: Cta }[] = [
  {
    match: /compress|ছবির সাইজ|image/i,
    cta: {
      eyebrow: "Free tool",
      title: "Compress your images right now",
      desc: "Shrink JPG, PNG and WebP files by up to 80% — in your browser, no upload, no signup.",
      to: "/tools/image-compressor",
      label: "Open Image Compressor",
    },
  },
  {
    match: /bkash|nagad|rocket|courier|pathao|steadfast|redx|e-?commerce/i,
    cta: {
      eyebrow: "Service",
      title: "Selling online? Get a store that converts",
      desc: "We build e-commerce stores with bKash, Nagad, card payments and courier integration built in.",
      to: "/services/ecommerce-setup",
      label: "See E-commerce Setup",
    },
  },
  {
    match: /chatgpt|claude|gemini|grok|\bai\b|prompt/i,
    cta: {
      eyebrow: "Digital product",
      title: "Get better results from AI, faster",
      desc: "100 tested prompts for ChatGPT, Claude and Gemini — marketing, coding and writing.",
      to: "/products/100-ai-prompt-library",
      label: "View the Prompt Library",
    },
  },
  {
    match: /freelanc|ফ্রিল্যান্স|income|আয়|money/i,
    cta: {
      eyebrow: "For freelancers",
      title: "Send professional invoices to clients — free",
      desc: "Create clean PDF invoices in BDT or USD in seconds. No signup, nothing uploaded.",
      to: "/tools/invoice-generator",
      label: "Open Invoice Generator",
    },
  },
];

const DEFAULT_CTA: Cta = {
  eyebrow: "Work with us",
  title: "Need a fast, modern website?",
  desc: "We design and build websites, stores and landing pages for businesses in Bangladesh and beyond.",
  to: "/services",
  label: "Explore our services",
};

export function PostCta({
  slug,
  title,
  category,
}: {
  slug: string;
  title: string;
  category: string;
}) {
  const haystack = `${slug} ${title} ${category}`;
  const cta = RULES.find((r) => r.match.test(haystack))?.cta ?? DEFAULT_CTA;

  return (
    <aside className="mt-12 flex flex-col gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          {cta.eyebrow}
        </p>
        <h2 className="mt-1 font-display text-lg font-semibold">{cta.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{cta.desc}</p>
      </div>
      <Link
        to={cta.to}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
      >
        {cta.label} <ArrowRight className="h-4 w-4" />
      </Link>
    </aside>
  );
}
