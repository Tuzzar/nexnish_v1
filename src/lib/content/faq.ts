// Built-in FAQ content (defaults for the admin CMS).

export type FaqItem = { q: string; a: string };
export type FaqGroup = { category: string; items: FaqItem[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    category: "General",
    items: [
      {
        q: "What is NexNish?",
        a: "NexNish is a studio and platform offering digital products, web services, and free tools for creators, founders, and small businesses.",
      },
      {
        q: "Where are you based?",
        a: "We work remotely with clients worldwide. Our core team is based in Bangladesh, so we're comfortable delivering in both English and Bangla.",
      },
      {
        q: "How can I contact you?",
        a: "Use the Contact page, WhatsApp widget in the bottom-right, or email us — we usually reply within one business day.",
      },
    ],
  },
  {
    category: "Services & Pricing",
    items: [
      {
        q: "How does pricing work?",
        a: "Every project is scoped after a short discovery call. Our Pricing page shows starter tiers; final quotes depend on scope, integrations, and timeline.",
      },
      {
        q: "Do you offer monthly care plans?",
        a: "Yes. Monthly plans cover hosting checks, small edits, security updates, and performance monitoring. You can cancel anytime.",
      },
      {
        q: "What is your typical turnaround?",
        a: "Landing pages: 5–10 days. Full marketing sites: 2–4 weeks. E-commerce & custom apps: 4–8 weeks depending on scope.",
      },
      {
        q: "How do payments work?",
        a: "One-time projects are 50% upfront and 50% on delivery. Monthly plans are billed at the start of each cycle.",
      },
    ],
  },
  {
    category: "Products",
    items: [
      {
        q: "Are the digital products licensed for commercial use?",
        a: "Yes — every product includes a commercial license for a single end-product unless the listing says otherwise.",
      },
      {
        q: "Do you offer refunds?",
        a: "Because digital products are delivered instantly, we don't offer refunds once a file has been downloaded. Reach out if something isn't working — we'll make it right. Full details are on our Refund Policy page.",
      },
      {
        q: "Will I get updates after purchase?",
        a: "Yes. All products include free updates for the version you purchased, delivered to the same email.",
      },
    ],
  },
  {
    category: "Tools",
    items: [
      {
        q: "Are the tools free?",
        a: "All tools listed under /tools are 100% free with no signup. Image compression, format conversion, background removal, and more run right in your browser.",
      },
      {
        q: "Do you store my uploaded files?",
        a: "No. Tools like the Image Compressor, Converter, and Background Remover process files entirely in your browser — nothing is uploaded to our servers.",
      },
      {
        q: "Can I request a new tool?",
        a: "Absolutely — send us a message on the Contact page with the tool you'd like to see and how you'd use it.",
      },
    ],
  },
  {
    category: "Account & Support",
    items: [
      {
        q: "Do I need an account to buy products or use tools?",
        a: "Tools are open to everyone. For product purchases, we send delivery to your email — an account isn't required.",
      },
      {
        q: "How do I get support?",
        a: "Email us or use the WhatsApp widget. Priority support is included in Growth and Scale tiers.",
      },
    ],
  },
];

// Homepage FAQ
export interface HomeFaqItem {
  q: string;
  a: string;
  category: "Services" | "Pricing" | "Tools";
}

export const HOME_FAQS: HomeFaqItem[] = [
  {
    q: "How fast can NexNish build and launch my website or SaaS?",
    a: "Standard landing pages take 3–5 business days, business websites take 7–10 days, and custom full-stack web applications take 2–3 weeks. Because we build on modern, modular architectures (React 19 + TanStack), we move faster than traditional agencies without cutting corners.",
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
