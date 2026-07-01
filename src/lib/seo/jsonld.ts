// JSON-LD schema helpers for NexNish.
// Use with route head().scripts: [{ type: "application/ld+json", children: JSON.stringify(...) }].

export const SITE_URL = "https://nexnish.lovable.app";
export const SITE_NAME = "NexNish";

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
  image?: string;
}

export function articleLd(a: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    author: { "@type": "Person", name: a.author ?? SITE_NAME },
    datePublished: a.datePublished,
    image: a.image,
    mainEntityOfPage: `${SITE_URL}/blog/${a.slug}`,
    publisher: { "@type": "Organization", name: SITE_NAME },
  };
}

export interface ProductInput {
  name: string;
  description: string;
  slug?: string;
  image?: string;
  price: number;
  currency?: string;
}

export function productLd(p: ProductInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.image,
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: p.currency ?? "USD",
      availability: "https://schema.org/InStock",
      url: p.slug ? `${SITE_URL}/products/${p.slug}` : `${SITE_URL}/products`,
    },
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
