import { Link } from "@tanstack/react-router";
import { Calendar, Calculator, KeyRound, ImageDown, QrCode, Ruler } from "lucide-react";
import { Section, SectionHeader } from "./Section";

const TOOLS = [
  { icon: Calendar, title: "Age Calculator", to: "/tools" },
  { icon: Calculator, title: "EMI Calculator", to: "/tools" },
  { icon: KeyRound, title: "Password Generator", to: "/tools" },
  { icon: ImageDown, title: "Image Compressor", to: "/tools" },
  { icon: QrCode, title: "QR Generator", to: "/tools" },
  { icon: Ruler, title: "Unit Converter", to: "/tools" },
];

export function PopularTools() {
  return (
    <Section>
      <SectionHeader eyebrow="Tools" titleKey="section.tools.title" subKey="section.tools.sub" to="/tools" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <Link
            key={t.title}
            to={t.to}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground">
              <t.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-display text-base font-semibold">{t.title}</p>
              <p className="text-xs text-muted-foreground">Free · No signup</p>
            </div>
            <span className="text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary">→</span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
