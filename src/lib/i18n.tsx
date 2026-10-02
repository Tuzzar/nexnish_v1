import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "bn";

type Dict = Record<string, { en: string; bn: string }>;

export const dict = {
  "nav.home": { en: "Home", bn: "হোম" },
  "nav.products": { en: "Products", bn: "প্রোডাক্ট" },
 "nav.services": { en: "Services", bn: "সার্ভিস" },
 "nav.pricing": { en: "Pricing", bn: "প্রাইসিং" },
  "nav.tools": { en: "Tools", bn: "টুলস" },
  "nav.blog": { en: "Blog", bn: "ব্লগ" },
  "nav.resources": { en: "Resources", bn: "রিসোর্স" },
  "nav.portfolio": { en: "Portfolio", bn: "পোর্টফোলিও" },
  "nav.contact": { en: "Contact", bn: "যোগাযোগ" },
  "nav.about": { en: "About", bn: "আমাদের সম্পর্কে" },
  "nav.faq": { en: "FAQ", bn: "সাধারণ প্রশ্ন" },
  "nav.reviews": { en: "Reviews", bn: "রিভিউ" },
  "nav.company": { en: "Company", bn: "কোম্পানি" },

  "cta.getStarted": { en: "Get Started", bn: "শুরু করুন" },
  "cta.explore": { en: "Explore", bn: "এক্সপ্লোর করুন" },
  "cta.viewAll": { en: "View all", bn: "সব দেখুন" },
  "cta.learnMore": { en: "Learn more", bn: "আরও জানুন" },
  "cta.contactUs": { en: "Contact us", bn: "যোগাযোগ করুন" },
  "cta.send": { en: "Send message", bn: "পাঠান" },

  "hero.badge": { en: "Build · Sell · Grow", bn: "তৈরি · বিক্রি · গ্রোথ" },
  "hero.title1": { en: "Digital products,", bn: "ডিজিটাল প্রোডাক্ট," },
  "hero.title2": { en: "services & tools.", bn: "সার্ভিস ও টুলস।" },
  "hero.title3": { en: "All in one place.", bn: "সব এক জায়গায়।" },
  "hero.sub": {
    en: "NexNish is your launchpad — premium templates, expert web services, free tools, and tutorials to help creators and businesses ship faster.",
    bn: "NexNish আপনার লঞ্চপ্যাড — প্রিমিয়াম টেমপ্লেট, এক্সপার্ট ওয়েব সার্ভিস, ফ্রি টুলস এবং টিউটোরিয়াল যা ক্রিয়েটর ও বিজনেসকে দ্রুত গ্রো করতে সাহায্য করে।",
  },

  "section.products.title": { en: "Featured Products", bn: "ফিচারড প্রোডাক্ট" },
  "section.products.sub": {
    en: "Hand-crafted templates, prompts, and assets ready to download.",
    bn: "হাতে তৈরি টেমপ্লেট, প্রম্পট এবং অ্যাসেট — ডাউনলোডের জন্য প্রস্তুত।",
  },
  "section.services.title": { en: "Services we deliver", bn: "আমাদের সার্ভিস" },
  "section.services.sub": {
    en: "From idea to launch — we build websites that perform and convert.",
    bn: "আইডিয়া থেকে লঞ্চ — আমরা পারফর্মিং ও কনভার্টিং ওয়েবসাইট বানাই।",
  },
  "section.tools.title": { en: "Free tools", bn: "ফ্রি টুলস" },
  "section.tools.sub": {
    en: "Useful little utilities you can use right now — no signup needed.",
    bn: "এখনই ব্যবহার করার মতো ছোট ছোট দরকারি টুলস — সাইনআপ লাগবে না।",
  },
  "section.blog.title": { en: "Latest from the blog", bn: "ব্লগ থেকে নতুন" },
  "section.blog.sub": {
    en: "Tutorials, deep-dives, and field notes from building on the web.",
    bn: "টিউটোরিয়াল, ডিপ-ডাইভ এবং ওয়েব বিল্ড করার অভিজ্ঞতা।",
  },
  "section.testimonials.title": { en: "What clients say", bn: "ক্লায়েন্টরা কী বলেন" },
  "section.testimonials.sub": {
    en: "Real words from people we've worked with.",
    bn: "যাদের সাথে কাজ করেছি, তাদের আসল মন্তব্য।",
  },

  "section.bento.title": { en: "Engineered for speed, built for conversion", bn: "গতি ও কনভার্শনের জন্য পারফেক্ট আর্কিটেকচার" },
  "section.bento.sub": {
    en: "The three pillars of NexNish: cutting-edge web engineering, free client-side browser utilities, and digital assets.",
    bn: "NexNish-এর মূল ৩টি স্তম্ভ: আধুনিক ওয়েব ইঞ্জিনিয়ারিং, ফ্রি ক্লায়েন্ট-সাইড ব্রাউজার টুলস এবং রেডিমেড ডিজিটাল অ্যাসেট।",
  },

  "section.estimator.title": { en: "Interactive Project Estimator", bn: "ইন্টারঅ্যাক্টিভ প্রজেক্ট ক্যালকুলেটর" },
  "section.estimator.sub": {
    en: "Select your requirements and calculate an instant estimated budget in BDT with timeline.",
    bn: "আপনার প্রয়োজনীয় ফিচার বেছে নিন এবং তাৎক্ষণিক বাজেট ও আনুমানিক সময় হিসাব করুন।",
  },

  "section.workflow.title": { en: "How We Deliver Excellence", bn: "আমাদের কাজের সুশৃঙ্খল প্রসেস" },
  "section.workflow.sub": {
    en: "A transparent 4-stage engineering sprint from initial blueprint to production launch.",
    bn: "ব্লুপ্রিন্ট থেকে প্রোডাকশন লঞ্চ — ৪টি স্বচ্ছ ও প্রফেশনাল ধাপে ডেলিভারি।",
  },

  "section.comparison.title": { en: "Why Choose NexNish", bn: "কেন NexNish বেছে নেবেন" },
  "section.comparison.sub": {
    en: "See how our modern engineering stacks up against traditional agencies and freelancers.",
    bn: "অন্যান্য ট্র্যাডিশনাল এজেন্সি ও ফ্রিল্যান্সারদের তুলনায় আমাদের কাজের পার্থক্য দেখুন।",
  },

  "section.faq.title": { en: "Frequently Asked Questions", bn: "সাধারণ জিজ্ঞাসা ও উত্তর" },
  "section.faq.sub": {
    en: "Clear, straightforward answers to everything you might wonder about working with us.",
    bn: "আমাদের সাথে কাজ করা সংক্রান্ত সব প্রয়োজনীয় প্রশ্নের সহজ ও স্পষ্ট উত্তর।",
  },

  "cta.banner.title": { en: "Have a project in mind?", bn: "প্রজেক্ট আছে মাথায়?" },
  "cta.banner.sub": {
    en: "Let's build something your customers will love.",
    bn: "চলুন এমন কিছু বানাই যেটা আপনার কাস্টমাররা ভালোবাসবে।",
  },

  "about.title": { en: "About NexNish", bn: "NexNish সম্পর্কে" },
  "about.lead": {
    en: "We're a small, focused studio building digital products, web experiences, and useful tools — for creators, founders, and small businesses.",
    bn: "আমরা একটি ছোট ও ফোকাসড স্টুডিও — ক্রিয়েটর, ফাউন্ডার ও স্মল বিজনেসের জন্য ডিজিটাল প্রোডাক্ট, ওয়েব এক্সপেরিয়েন্স ও দরকারি টুলস তৈরি করি।",
  },

  "contact.title": { en: "Get in touch", bn: "যোগাযোগ করুন" },
  "contact.sub": {
    en: "Tell us about your project. We usually reply within a day.",
    bn: "আপনার প্রজেক্টের কথা বলুন। সাধারণত একদিনের মধ্যে রিপ্লাই দেই।",
  },
  "contact.name": { en: "Your name", bn: "আপনার নাম" },
  "contact.email": { en: "Email address", bn: "ইমেইল" },
  "contact.whatsapp": { en: "WhatsApp / Phone", bn: "হোয়াটসঅ্যাপ / ফোন" },
  "contact.optional": { en: "Optional", bn: "ঐচ্ছিক" },
  "contact.contactHint": {
    en: "Please provide either your Email or WhatsApp number so we can get back to you.",
    bn: "দয়া করে আপনার ইমেইল অথবা হোয়াটসঅ্যাপ নম্বর দিন যাতে আমরা আপনার সাথে যোগাযোগ করতে পারি।",
  },
  "contact.validationError": {
    en: "Please provide at least your Email or WhatsApp number.",
    bn: "দয়া করে আপনার ইমেইল অথবা হোয়াটসঅ্যাপ নম্বর দিন।",
  },
  "contact.message": { en: "Message", bn: "মেসেজ" },

  "footer.tagline": {
    en: "Build · Sell · Grow with NexNish.",
    bn: "তৈরি · বিক্রি · গ্রোথ — NexNish-এর সাথে।",
  },
  "footer.explore": { en: "Explore", bn: "এক্সপ্লোর" },
  "footer.company": { en: "Company", bn: "কোম্পানি" },
  "footer.legal": { en: "Legal", bn: "লিগ্যাল" },
  "footer.rights": { en: "All rights reserved.", bn: "সর্বস্বত্ব সংরক্ষিত।" },
} satisfies Dict;

export type TKey = keyof typeof dict;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("nexnish-lang")) as Lang | null;
    if (saved === "en" || saved === "bn") setLangState(saved);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("nexnish-lang", l);
  };

  const t = (k: TKey) => dict[k][lang];

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
