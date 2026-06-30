import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, MapPin, Send, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";


export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — NexNish" },
      { name: "description", content: "Get in touch with NexNish. We usually reply within a day." },
      { property: "og:title", content: "Contact — NexNish" },
      { property: "og:description", content: "Tell us about your project." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);

  return (
    <section className="relative overflow-hidden bg-hero-glow">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Contact</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{t("contact.title")}</h1>
          <p className="mt-3 text-muted-foreground">{t("contact.sub")}</p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              { icon: Mail, title: "Email", value: "hello@nexnish.com", href: "mailto:hello@nexnish.com" },
              { icon: MessageCircle, title: "WhatsApp", value: "+880 1XXX-XXXXXX", href: "https://wa.me/" },
              { icon: MapPin, title: "Location", value: "Dhaka, Bangladesh" },
            ].map((c) => (
              <a
                key={c.title}
                href={c.href ?? "#"}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] shadow-glow">
                  <c.icon className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{c.title}</p>
                  <p className="mt-0.5 font-medium">{c.value}</p>
                </div>
              </a>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-3"
          >
            <div className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="name">{t("contact.name")}</Label>
                <Input id="name" required placeholder="Jane Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">{t("contact.email")}</Label>
                <Input id="email" type="email" required placeholder="jane@company.com" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">{t("contact.message")}</Label>
                <Textarea id="message" required rows={5} placeholder="Tell us about your project…" />
              </div>
              <Button
                type="submit"
                size="lg"
                className="bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90"
              >
                <Send className="h-4 w-4" />
                {t("cta.send")}
              </Button>
              {sent && (
                <p className="rounded-md bg-primary/10 px-4 py-3 text-sm text-primary">
                  Thanks — we'll get back to you soon. (Demo form, not wired to backend yet.)
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
