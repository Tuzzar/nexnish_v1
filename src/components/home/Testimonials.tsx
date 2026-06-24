import { Quote, Star } from "lucide-react";
import { Section, SectionHeader } from "./Section";

const TESTIMONIALS = [
  {
    name: "Ariful Islam",
    role: "Founder, Sundor Studio",
    quote: "NexNish delivered our entire e-commerce site in two weeks. Performance, design, support — top notch.",
  },
  {
    name: "Sara Ahmed",
    role: "Marketing Lead, Brio",
    quote: "The pitch deck template alone closed our seed round. Worth every taka.",
  },
  {
    name: "Tanvir Hasan",
    role: "Indie Developer",
    quote: "Their free tools are surprisingly polished. I use the EMI calculator weekly.",
  },
];

export function Testimonials() {
  return (
    <Section>
      <SectionHeader eyebrow="Testimonials" titleKey="section.testimonials.title" subKey="section.testimonials.sub" />
      <div className="grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="relative rounded-2xl border border-border bg-card p-7">
            <Quote className="absolute right-6 top-6 h-6 w-6 text-primary/30" />
            <div className="mb-3 flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-primary text-primary" />
              ))}
            </div>
            <blockquote className="text-sm leading-relaxed text-foreground/90">"{t.quote}"</blockquote>
            <figcaption className="mt-5 border-t border-border pt-4">
              <p className="font-semibold">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
