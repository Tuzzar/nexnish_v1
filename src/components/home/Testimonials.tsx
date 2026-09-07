import { Quote, Star, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Section, SectionHeader } from "./Section";
import { listApprovedReviews, type PublicReview } from "@/lib/reviews.functions";

const FALLBACK: PublicReview[] = [
  {
    id: "f1",
    name: "Ariful Islam",
    role: "Founder, Sundor Studio",
    rating: 5,
    quote:
      "NexNish delivered our entire e-commerce site in two weeks. Performance, design, support — top notch.",
    featured: true,
    created_at: new Date(0).toISOString(),
  },
  {
    id: "f2",
    name: "Sara Ahmed",
    role: "Marketing Lead, Brio",
    rating: 5,
    quote: "The pitch deck template alone closed our seed round. Worth every taka.",
    featured: true,
    created_at: new Date(0).toISOString(),
  },
  {
    id: "f3",
    name: "Tanvir Hasan",
    role: "Indie Developer",
    rating: 5,
    quote: "Their free tools are surprisingly polished. I use the EMI calculator weekly.",
    featured: true,
    created_at: new Date(0).toISOString(),
  },
];

export function Testimonials() {
  const { data } = useQuery({
    queryKey: ["reviews", "approved"],
    queryFn: () => listApprovedReviews(),
  });

  const approved = data ?? [];
  const featured = approved.filter((r) => r.featured);
  const source = featured.length >= 3 ? featured : approved;
  const items = source.length >= 3 ? source.slice(0, 3) : FALLBACK;

  return (
    <Section>
      <SectionHeader
        eyebrow="Testimonials"
        titleKey="section.testimonials.title"
        subKey="section.testimonials.sub"
      />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((t) => (
          <figure
            key={t.id}
            className="relative rounded-2xl border border-border/80 bg-card p-7 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated flex flex-col justify-between"
          >
            <div>
              <Quote className="absolute right-6 top-6 h-6 w-6 text-primary/25" />
              <div className="mb-3.5 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < t.rating ? "fill-primary text-primary" : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <blockquote className="text-sm leading-relaxed text-foreground">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
            </div>
            <figcaption className="mt-6 border-t border-border/80 pt-4">
              <p className="font-display text-sm font-semibold text-foreground">{t.name}</p>
              {t.role && <p className="text-xs font-medium text-muted-foreground">{t.role}</p>}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link
          to="/reviews"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Share your experience <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
}
