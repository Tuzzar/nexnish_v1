import { Check, X, ShieldCheck, HelpCircle } from "lucide-react";
import { Section, SectionHeader } from "./Section";

interface ComparisonRow {
  feature: string;
  nexnish: string;
  traditional: string;
  freelancers: string;
}

const COMPARISONS: ComparisonRow[] = [
  {
    feature: "Delivery Turnaround",
    nexnish: "1–2 Weeks (Fast Sprints)",
    traditional: "2–4 Months (Heavy Overhead)",
    freelancers: "Unpredictable / Delayed",
  },
  {
    feature: "Technology Stack",
    nexnish: "React 19, TanStack & Edge Functions",
    traditional: "Heavy WordPress / Legacy PHP",
    freelancers: "Varies / Often Inconsistent",
  },
  {
    feature: "Pricing Transparency",
    nexnish: "Fixed Upfront in BDT (Zero Surprises)",
    traditional: "Expensive retainers & hidden billings",
    freelancers: "Scope creep & renegotiations",
  },
  {
    feature: "Source Code Ownership",
    nexnish: "100% Full GitHub Repo & Assets Transfer",
    traditional: "Proprietary lock-in / recurring license",
    freelancers: "Partial or messy handover",
  },
  {
    feature: "Performance & SEO",
    nexnish: "95–100 Mobile PageSpeed Guaranteed",
    traditional: "Often bloated with 40+ plugins",
    freelancers: "Rarely tested for Core Web Vitals",
  },
  {
    feature: "Post-Launch Support",
    nexnish: "30 Days Free Dedicated Bug Support",
    traditional: "Paid retainer required from day one",
    freelancers: "Disappears after final payment",
  },
];

export function AgencyComparison() {
  return (
    <Section className="border-t border-border/60 bg-surface/30">
      <SectionHeader
        eyebrow="The Difference"
        titleKey="section.comparison.title"
        subKey="section.comparison.sub"
      />

      <div className="overflow-x-auto rounded-3xl border border-border/80 bg-card shadow-elevated">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/80 bg-surface/70">
              <th className="p-4 sm:p-6 font-display font-semibold text-foreground">
                Key Deliverables
              </th>
              {/* Highlighted NexNish Column */}
              <th className="relative p-4 sm:p-6 bg-primary/10 border-x border-primary/30">
                <div className="flex items-center gap-1.5 font-display text-base font-bold text-primary">
                  <ShieldCheck className="h-4 w-4" />
                  <span>NexNish Studio</span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Modern Engineering
                </span>
              </th>
              <th className="p-4 sm:p-6 font-display font-medium text-muted-foreground">
                Traditional Agencies
              </th>
              <th className="p-4 sm:p-6 font-display font-medium text-muted-foreground">
                Average Freelancer
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {COMPARISONS.map((row) => (
              <tr key={row.feature} className="transition-colors hover:bg-surface/40">
                <td className="p-4 sm:p-6 font-semibold text-foreground">
                  {row.feature}
                </td>

                {/* NexNish cell */}
                <td className="p-4 sm:p-6 bg-primary/5 border-x border-primary/20 font-medium text-primary">
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0 stroke-[3]" />
                    <span>{row.nexnish}</span>
                  </div>
                </td>

                {/* Traditional agency cell */}
                <td className="p-4 sm:p-6 text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-red-400 shrink-0" />
                    <span>{row.traditional}</span>
                  </div>
                </td>

                {/* Freelancer cell */}
                <td className="p-4 sm:p-6 text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
                    <span>{row.freelancers}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
