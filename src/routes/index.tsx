import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { PopularTools } from "@/components/home/PopularTools";
import { LatestBlog } from "@/components/home/LatestBlog";
import { Testimonials } from "@/components/home/Testimonials";
import { CTABanner } from "@/components/home/CTABanner";
import { Reveal } from "@/components/util/Reveal";
import { ogImageUrl, ogImageMeta } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NexNish — Digital Products, Services & Free Tools" },
      {
        name: "description",
        content:
          "Premium templates, prompts, and scripts. Expert web development services. Free tools for everyday use. NexNish helps you build, sell, and grow.",
      },
      { property: "og:title", content: "NexNish — Build · Sell · Grow" },
      {
        property: "og:description",
        content: "Digital products, web services and free tools — all in one place.",
      },
      { property: "og:url", content: "/" },
      ...ogImageMeta(ogImageUrl({ title: "Build · Sell · Grow", subtitle: "Digital products, web services & free tools — all in one place.", tag: "NexNish" })),
    ],

    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});




function Index() {
  return (
    <>
      <Hero />
      <Reveal><PopularTools /></Reveal>
      <Reveal><FeaturedProducts /></Reveal>
      <Reveal><FeaturedServices /></Reveal>
      <Reveal><LatestBlog /></Reveal>
      <Reveal><Testimonials /></Reveal>
      <Reveal><CTABanner /></Reveal>
    </>
  );
}
