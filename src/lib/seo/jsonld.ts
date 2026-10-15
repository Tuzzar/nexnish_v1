// JSON-LD schema helpers for NexNish.
// Use with route head().scripts: [{ type: "application/ld+json", children: JSON.stringify(...) }].

export const SITE_URL = "https://nexnish.com";
export const SITE_NAME = "NexNish";

/** Absolute URL for a path or an already-absolute URL (e.g. uploaded media). */
export function absoluteUrl(src: string) {
  return /^https?:\/\//.test(src) ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}

/** Build absolute URL to the dynamic OG image endpoint. */
export function ogImageUrl(params: { title: string; subtitle?: string; tag?: string }) {
  const q = new URLSearchParams();
  q.set("title", params.title);
  if (params.subtitle) q.set("subtitle", params.subtitle);
  if (params.tag) q.set("tag", params.tag);
  return `${SITE_URL}/api/og?${q.toString()}`;
}

/** Meta tag pairs for og:image + twitter:image. */
export function ogImageMeta(url: string) {
  return [
    { property: "og:image", content: url },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:type", content: "image/svg+xml" },
    { name: "twitter:image", content: url },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

export interface Crumb {
  name: string;
  path: string; // absolute path like "/products"
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

export interface ArticleInput {
  title: string;
  description: string;
  slug: string;
  author?: string;
  datePublished?: string; // ISO
  dateModified?: string; // ISO
  image?: string;
  category?: string;
  inLanguage?: string;
}

export function articleLd(a: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    inLanguage: a.inLanguage ?? "en-US",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${a.slug}`,
    },
    author: {
      "@type": "Person",
      name: a.author ?? SITE_NAME,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/nexnish-horizontal-white-text.svg`,
      },
    },
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    image: a.image ? [a.image] : undefined,
    articleSection: a.category,
  };
}

export interface ProductInput {
  name: string;
  description: string;
  slug?: string;
  image?: string;
  price: number;
  currency?: string;
  category?: string;
  brand?: string;
}

export function productLd(p: ProductInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.image ? [p.image] : undefined,
    category: p.category,
    brand: {
      "@type": "Brand",
      name: p.brand ?? SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: p.currency ?? "BDT",
      availability: "https://schema.org/InStock",
      url: p.slug ? `${SITE_URL}/products/${p.slug}` : `${SITE_URL}/products`,
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
}

export interface ServiceInput {
  name: string;
  description: string;
  slug: string;
  price: number;
  currency?: string;
  category?: string;
}

export function serviceLd(s: ServiceInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    serviceType: s.category,
    url: `${SITE_URL}/services/${s.slug}`,
    areaServed: ["BD", "Worldwide"],
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      price: s.price,
      priceCurrency: s.currency ?? "BDT",
      url: `${SITE_URL}/services/${s.slug}`,
    },
  };
}

export function softwareAppLd(a: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: a.name,
    description: a.description,
    url: `${SITE_URL}${a.path}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (runs in the browser)",
    offers: { "@type": "Offer", price: 0, priceCurrency: "BDT" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}

export function itemListLd(name: string, urls: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: urls.map((u, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}${u}`,
    })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

export const jsonLdScript = (data: unknown) => ({
  type: "application/ld+json" as const,
  children: JSON.stringify(data),
});
