import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Download,
  FileType,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cmsFromSnapshot, useCms, useContact } from "@/lib/cms/context";
import { cmsQueryOptions } from "@/lib/cms/query";
import { productImage } from "@/lib/cms/collections/products";
import { metaDescription } from "@/lib/seo/meta";
import {
  absoluteUrl,
  breadcrumbLd,
  jsonLdScript,
  ogImageMeta,
  ogImageUrl,
  productLd,
  SITE_URL,
} from "@/lib/seo/jsonld";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context }) => {
    const { products } = cmsFromSnapshot(
      await context.queryClient.ensureQueryData(cmsQueryOptions),
    );
    const product = products.find((x) => x.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    if (!p) return {};
    const url = `${SITE_URL}/products/${p.slug}`;
    return {
      meta: [
        { title: `${p.title} — ${p.category} | NexNish` },
        { name: "description", content: metaDescription(`${p.description} ${p.overview}`) },
        { property: "og:title", content: p.title },
        { property: "og:description", content: p.description },
        { property: "og:url", content: url },
        ...ogImageMeta(
          ogImageUrl({
            title: p.title,
            subtitle: `৳ ${p.price.toLocaleString()} · ${p.description}`,
            tag: p.category,
          }),
        ),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
            { name: p.title, path: `/products/${p.slug}` },
          ]),
        ),
        jsonLdScript(
          productLd({
            name: p.title,
            description: p.description,
            slug: p.slug,
            image: absoluteUrl(productImage(p)),
            category: p.category,
            price: p.price,
          }),
        ),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Product not found</h1>
      <p className="mt-3 text-muted-foreground">
        This product doesn't exist or is no longer available.
      </p>
      <Link
        to="/products"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
    </div>
  ),
  component: ProductPage,
});

const ORDER_STEPS = [
  {
    title: "Send your order",
    desc: "Tap “Order on WhatsApp” — the product and price are filled in for you.",
  },
  {
    title: "Pay securely",
    desc: "bKash, Nagad, Rocket or bank transfer in Bangladesh. PayPal or Wise for international buyers.",
  },
  {
    title: "Get your files",
    desc: "We send your download link and license as soon as payment is confirmed.",
  },
];

function ProductPage() {
  const { email: CONTACT_EMAIL, whatsappLink } = useContact();
  const { products } = useCms();
  const { product: p } = Route.useLoaderData();
  const hasDiscount = p.oldPrice > p.price;
  const discount = hasDiscount ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const orderMessage = `Hi NexNish, I'd like to buy "${p.title}" (৳${p.price.toLocaleString()}). How do I pay?`;
  const related = [
    ...products.filter((x) => x.slug !== p.slug && x.category === p.category),
    ...products.filter((x) => x.slug !== p.slug && x.category !== p.category),
  ].slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-foreground">
          Products
        </Link>
        <span>/</span>
        <span className="truncate text-foreground">{p.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* Cover */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-muted/20">
          <img
            src={productImage(p)}
            alt={p.title}
            className="aspect-[4/3] h-full w-full object-cover"
          />
          {p.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-[image:var(--gradient-sunset)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-foreground">
              {p.badge}
            </span>
          )}
        </div>

        {/* Buy box */}
        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {p.category}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {p.title}
          </h1>
          <p className="mt-3 text-muted-foreground">{p.description}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="gradient-text font-display text-4xl font-bold">
              ৳ {p.price.toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="text-sm text-muted-foreground line-through">
                  ৳ {p.oldPrice.toLocaleString()}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappLink(orderMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" /> Order on WhatsApp
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Order: ${p.title}`)}&body=${encodeURIComponent(orderMessage)}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold transition-colors hover:border-primary/40"
            >
              <Mail className="h-4 w-4" /> Order by email
            </a>
          </div>

          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <Download className="h-4 w-4 text-primary" /> Digital download
            </li>
            <li className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" /> Free lifetime updates
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-primary" /> Commercial license
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <Link to="/refund-policy" className="hover:text-foreground hover:underline">
                Refund policy
              </Link>
            </li>
          </ul>

          {p.formats.length > 0 && (
            <div className="mt-6 rounded-2xl border border-border bg-card/60 p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <FileType className="h-3.5 w-3.5" /> Formats
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.formats.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="mt-16 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl font-bold">Overview</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
              {p.overview || p.description}
            </p>
          </section>
          {p.includes.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold">What's included</h2>
              <ul className="mt-4 space-y-3">
                {p.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-6">
          {p.idealFor.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                <Users className="h-5 w-5 text-primary" /> Ideal for
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {p.idealFor.map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">How ordering works</h2>
            <ol className="mt-4 space-y-4">
              {ORDER_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-sunset)] text-[11px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {/* Related */}
      <section className="mt-20">
        <h2 className="font-display text-2xl font-bold">You might also like</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <Link
              key={r.slug}
              to="/products/$slug"
              params={{ slug: r.slug }}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              <img
                src={productImage(r)}
                alt={r.title}
                loading="lazy"
                className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {r.category}
                </p>
                <h3 className="mt-1 font-display font-semibold">{r.title}</h3>
                <p className="mt-2 gradient-text font-display font-bold">
                  ৳ {r.price.toLocaleString()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
