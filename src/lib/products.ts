import {
  FileText,
  Image as ImageIcon,
  Code2,
  BookOpen,
  LayoutTemplate,
  Bot,
  Palette,
  type LucideIcon,
} from "lucide-react";

export type ProductCategory = "Templates" | "E-books" | "Prompts" | "Scripts";

export type Product = {
  slug: string;
  title: string;
  description: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  icon: LucideIcon;
  color: string;
  badge?: string;
  /** Longer pitch shown on the product page. */
  overview: string;
  /** What the buyer gets in the download. */
  includes: string[];
  /** File formats / platforms. */
  formats: string[];
  /** Who it's for. */
  idealFor: string[];
};

export const PRODUCT_CATEGORIES: { key: ProductCategory | "All"; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Templates", label: "Templates" },
  { key: "E-books", label: "E-books" },
  { key: "Prompts", label: "Prompts" },
  { key: "Scripts", label: "Scripts" },
];

export const PRODUCTS: Product[] = [
  {
    slug: "startup-pitch-deck-kit",
    title: "Startup Pitch Deck Kit",
    description: "20+ investor-ready slide templates in Figma, PowerPoint and Google Slides.",
    category: "Templates",
    price: 4500,
    oldPrice: 7500,
    icon: LayoutTemplate,
    color: "from-orange-500/25 to-amber-500/10",
    badge: "Bestseller",
    overview:
      "A complete, investor-ready pitch deck system. Pick the slides you need, drop in your numbers and story, and present a deck that looks like it came from a funded startup — without hiring a designer.",
    includes: [
      "20+ ready-made slide layouts (problem, solution, market, traction, team, ask)",
      "Editable charts, tables and icons",
      "Light and dark colour themes",
      "Quick-start guide on structuring your pitch",
    ],
    formats: ["Figma", "PowerPoint (.pptx)", "Google Slides"],
    idealFor: [
      "Founders raising a pre-seed or seed round",
      "Startups pitching at competitions & accelerators",
      "Agencies preparing client proposals",
    ],
  },
  {
    slug: "100-ai-prompt-library",
    title: "100 AI Prompt Library",
    description: "Battle-tested prompts for ChatGPT, Claude & Gemini — marketing, code, writing.",
    category: "Prompts",
    price: 2490,
    oldPrice: 4000,
    icon: Bot,
    color: "from-fuchsia-500/25 to-rose-500/10",
    badge: "New",
    overview:
      "100 tested prompts organised by job-to-be-done, so you stop starting from a blank chat box. Each prompt has placeholders you fill in and works across ChatGPT, Claude and Gemini.",
    includes: [
      "100 prompts across marketing, coding and writing",
      "Fill-in-the-blank placeholders for each prompt",
      "Tips for getting better output from each model",
      "Searchable, copy-ready format",
    ],
    formats: ["Notion", "PDF"],
    idealFor: [
      "Marketers and content creators",
      "Developers using AI for code",
      "Freelancers delivering AI-assisted work",
    ],
  },
  {
    slug: "brand-identity-pack",
    title: "Brand Identity Pack",
    description: "Logo, color, type & social templates to launch a brand in a weekend.",
    category: "Templates",
    price: 6500,
    oldPrice: 9500,
    icon: Palette,
    color: "from-amber-500/25 to-yellow-500/10",
    overview:
      "Everything you need to give a new brand a consistent, professional look — logo layouts, colour and type systems, and social templates — so you can launch in a weekend.",
    includes: [
      "Logo layout templates",
      "Colour palette and typography system",
      "Social media post & story templates",
      "Simple brand guideline document",
    ],
    formats: ["Figma", "Canva"],
    idealFor: [
      "New businesses and side projects",
      "Freelance designers speeding up client work",
      "Creators building a personal brand",
    ],
  },
  {
    slug: "react-boilerplate-pro",
    title: "React Boilerplate Pro",
    description: "Production-ready React + Vite + Tailwind starter with auth and payments.",
    category: "Scripts",
    price: 5900,
    oldPrice: 9900,
    icon: Code2,
    color: "from-orange-400/25 to-red-500/10",
    overview:
      "Skip the first two weeks of setup. A production-ready React starter with routing, authentication and payments already wired, so you can focus on your actual product.",
    includes: [
      "React + Vite + Tailwind CSS project setup",
      "Authentication flow",
      "Payments integration",
      "Clean folder structure and setup guide",
    ],
    formats: ["Source code (GitHub repo / ZIP)", "TypeScript"],
    idealFor: [
      "Developers starting a new SaaS or web app",
      "Freelancers delivering client apps faster",
      "Teams that want a consistent starting point",
    ],
  },
  {
    slug: "freelancer-handbook",
    title: "The Freelancer Handbook",
    description: "150-page e-book on landing clients, pricing and scaling a freelance business.",
    category: "E-books",
    price: 1950,
    oldPrice: 3000,
    icon: BookOpen,
    color: "from-emerald-500/25 to-teal-500/10",
    overview:
      "A practical, 150-page guide to building a freelance business that pays well — from landing your first clients to pricing confidently and scaling beyond solo work.",
    includes: [
      "150-page e-book",
      "Client outreach and proposal frameworks",
      "Pricing and negotiation strategies",
      "Scaling and systems chapter",
    ],
    formats: ["PDF", "EPUB"],
    idealFor: [
      "New freelancers getting their first clients",
      "Freelancers who want to raise their rates",
      "Agency owners building processes",
    ],
  },
  {
    slug: "midjourney-prompt-pack",
    title: "Midjourney Prompt Pack",
    description: "200 cinematic prompts with reference images for stunning AI artwork.",
    category: "Prompts",
    price: 1850,
    oldPrice: 2800,
    icon: ImageIcon,
    color: "from-violet-500/25 to-indigo-500/10",
    overview:
      "200 cinematic Midjourney prompts with reference images, so you can see the result before you generate and get consistent, high-quality artwork faster.",
    includes: [
      "200 prompts grouped by style",
      "Reference image for each prompt",
      "Parameter tips (aspect ratio, stylize, chaos)",
      "Copy-ready prompt format",
    ],
    formats: ["Notion", "PDF"],
    idealFor: [
      "Designers and illustrators",
      "Content creators & marketers",
      "Anyone learning Midjourney",
    ],
  },
  {
    slug: "notion-business-os",
    title: "Notion Business OS",
    description: "All-in-one Notion workspace for tasks, CRM, finances and content planning.",
    category: "Templates",
    price: 3800,
    oldPrice: 5500,
    icon: FileText,
    color: "from-sky-500/25 to-blue-500/10",
    overview:
      "Run your whole business from one Notion workspace — tasks, clients, finances and content — all linked together so nothing slips through the cracks.",
    includes: [
      "Task and project manager",
      "Client CRM",
      "Finance tracker",
      "Content planner",
      "Setup guide",
    ],
    formats: ["Notion template (duplicate link)"],
    idealFor: [
      "Solo founders and freelancers",
      "Small teams and agencies",
      "Creators managing content and sponsors",
    ],
  },
  {
    slug: "ai-chatbot-starter",
    title: "AI Chatbot Starter",
    description: "Drop-in Next.js chatbot template with streaming, RAG and Stripe billing.",
    category: "Scripts",
    price: 7900,
    oldPrice: 12500,
    icon: Bot,
    color: "from-rose-500/25 to-pink-500/10",
    badge: "Hot",
    overview:
      "Launch your own AI chatbot product fast. A Next.js template with streaming chat, retrieval-augmented generation (RAG) over your documents, and Stripe billing already set up.",
    includes: [
      "Next.js chatbot UI with streaming responses",
      "RAG pipeline for your own documents",
      "Stripe subscription billing",
      "Deployment guide",
    ],
    formats: ["Source code (GitHub repo / ZIP)", "TypeScript"],
    idealFor: [
      "Developers building AI SaaS products",
      "Agencies shipping chatbots for clients",
      "Startups validating an AI idea",
    ],
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}
