import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { TechMarquee } from "@/components/home/TechMarquee";
import { BentoGrid } from "@/components/home/BentoGrid";
import { PopularTools } from "@/components/home/PopularTools";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { ProjectEstimator } from "@/components/home/ProjectEstimator";
import { WorkflowTimeline } from "@/components/home/WorkflowTimeline";
import { AgencyComparison } from "@/components/home/AgencyComparison";
import { LatestBlog } from "@/components/home/LatestBlog";
import { Testimonials } from "@/components/home/Testimonials";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { CTABanner } from "@/components/home/CTABanner";
import { Reveal } from "@/components/util/Reveal";
import { SectionDivider } from "@/components/home/SectionDivider";
import { ogImageUrl, ogImageMeta, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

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
      { property: "og:url", content: SITE_URL },
      ...ogImageMeta(
        ogImageUrl({
          title: "Build · Sell · Grow",
          subtitle: "Digital products, web services & free tools — all in one place.",
          tag: "NexNish",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "NexNish",
        url: SITE_URL,
        logo: `${SITE_URL}/nexnish-horizontal-white-text.svg`,
        description:
          "NexNish is a modern digital agency and platform offering digital products, web development services, and free browser tools.",
      }),
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "NexNish",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/blog?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      }),
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative w-full overflow-hidden">
      <Hero />

      {/* Subsequent sections slide over the fixed hero background like a curtain */}
      <div className="relative z-10 bg-background">
        <TechMarquee />

        <SectionDivider label="01 · Ecosystem" />
        <Reveal>
          <BentoGrid />
        </Reveal>

        <SectionDivider label="02 · Free Tools" />
        <Reveal>
          <PopularTools />
        </Reveal>

        <SectionDivider label="03 · Digital Assets" />
        <Reveal>
          <FeaturedProducts />
        </Reveal>

        <SectionDivider label="04 · Web Engineering" />
        <Reveal>
          <FeaturedServices />
        </Reveal>

        <SectionDivider label="05 · Project Estimator" />
        <Reveal>
          <ProjectEstimator />
        </Reveal>

        <SectionDivider label="06 · Agile Process" />
        <Reveal>
          <WorkflowTimeline />
        </Reveal>

        <SectionDivider label="07 · The Difference" />
        <Reveal>
          <AgencyComparison />
        </Reveal>

        <SectionDivider label="08 · Insights" />
        <Reveal>
          <LatestBlog />
        </Reveal>

        <SectionDivider label="09 · Client Feedback" />
        <Reveal>
          <Testimonials />
        </Reveal>

        <SectionDivider label="10 · Knowledge Base" />
        <Reveal>
          <HomeFAQ />
        </Reveal>

        <SectionDivider label="Next Step · Launch With Us" variant="glow" />
        <Reveal variant="scale">
          <CTABanner />
        </Reveal>
      </div>
    </div>
  );
}
