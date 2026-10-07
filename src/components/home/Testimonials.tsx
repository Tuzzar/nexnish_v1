import { Quote, Star, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Section, SectionHeader } from "./Section";
import { listApprovedReviews } from "@/lib/reviews.functions";

export function Testimonials() {
  const { data } = useQuery({
    queryKey: ["reviews", "approved"],
    queryFn: () => listApprovedReviews(),
  });

  const approved = data ?? [];
  const featured = approved.filter((r) => r.featured);
  const items = (featured.length >= 3 ? featured : approved).slice(0, 3);

  return (
    <Section>
      <SectionHeader
        eyebrow="Testimonials"
        titleKey="section.testimonials.title"
        subKey="section.testimonials.sub"
      />
      {items.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
          <Quote className="mx-auto h-6 w-6 text-primary/40" />
          <p className="mt-3 font-display text-lg font-semibold">
            Worked with us or used our tools?
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            We only show verified reviews from real clients. Yours could be the first.
          </p>
        </div>
      ) : (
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
      )}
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
