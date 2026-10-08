import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { TechMarquee } from "@/components/home/TechMarquee";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { PopularTools } from "@/components/home/PopularTools";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { ProjectEstimator } from "@/components/home/ProjectEstimator";
import { WorkflowTimeline } from "@/components/home/WorkflowTimeline";
import { LatestBlog } from "@/components/home/LatestBlog";
import { Testimonials } from "@/components/home/Testimonials";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { CTABanner } from "@/components/home/CTABanner";
import { Reveal } from "@/components/util/Reveal";
import { SectionDivider } from "@/components/home/SectionDivider";
import { ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NexNish — Web Design & Development Agency in Bangladesh" },
      {
        name: "description",
        content:
          "NexNish designs and builds fast websites, e-commerce stores and landing pages in Bangladesh — plus digital products and free browser tools. Get a free quote.",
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

        <SectionDivider label="01 · Web Services" />
        <Reveal>
          <FeaturedServices />
        </Reveal>

        <SectionDivider label="02 · Recent Work" />
        <Reveal>
          <FeaturedWork />
        </Reveal>

        <SectionDivider label="03 · Free Tools" />
        <Reveal>
          <PopularTools />
        </Reveal>

        <SectionDivider label="04 · Digital Products" />
        <Reveal>
          <FeaturedProducts />
        </Reveal>

        <SectionDivider label="05 · Project Estimator" />
        <Reveal>
          <ProjectEstimator />
        </Reveal>

        <SectionDivider label="06 · How We Work" />
        <Reveal>
          <WorkflowTimeline />
        </Reveal>

        <SectionDivider label="07 · Insights" />
        <Reveal>
          <LatestBlog />
        </Reveal>

        {/* Renders only when there are approved reviews. */}
        <Testimonials />

        <SectionDivider label="08 · Questions" />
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
