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

export type ProductCategory =
  | "Templates"
  | "E-books"
  | "Prompts"
  | "Scripts";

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
  },
];
