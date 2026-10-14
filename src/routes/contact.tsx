import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone, Send, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useContact } from "@/lib/cms/context";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact NexNish — Get a Free Website Quote" },
      {
        name: "description",
        content:
          "Contact NexNish on WhatsApp or email for a free website, e-commerce or SEO quote. We reply within one business day — based in Dhaka, Bangladesh.",
      },
      { property: "og:title", content: "Contact — NexNish" },
      { property: "og:description", content: "Tell us about your project." },
      { property: "og:url", content: `${SITE_URL}/contact` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Contact NexNish",
          subtitle: "Tell us about your project — we reply within a day.",
          tag: "Contact",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/contact` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]),
      ),
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const {
    email: CONTACT_EMAIL,
    phoneDisplay: PHONE_DISPLAY,
    phoneTel: PHONE_TEL,
    whatsappLink,
  } = useContact();
  const { t } = useI18n();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const whatsapp = String(data.get("whatsapp") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !message) {
      toast.error("Please fill in your name and message.");
      return;
    }

    if (!email && !whatsapp) {
      toast.error(t("contact.validationError"));
      return;
    }

    // Safely format contact information to satisfy Supabase contact_submissions schema & RLS:
    // length(email) BETWEEN 3 AND 200, length(message) BETWEEN 1 AND 5000
    const contactParts: string[] = [];
    if (email) contactParts.push(`Email: ${email}`);
    if (whatsapp) contactParts.push(`WhatsApp: ${whatsapp}`);
    const contactHeader = `[Contact: ${contactParts.join(" | ")}]`;

    const emailValue = email
      ? (whatsapp ? `${email} (WA: ${whatsapp})` : email).slice(0, 200)
      : `wa:${whatsapp}`.slice(0, 200);

    const fullMessage = `${contactHeader}\n\n${message}`.slice(0, 5000);

    const payload = {
      name,
      email: emailValue,
      message: fullMessage,
    };

    setSubmitting(true);
    const { error } = await supabase.from("contact_submissions").insert(payload);
    setSubmitting(false);
    if (error) {
      toast.error("Could not send. Please try again.");
      return;
    }
    setSent(true);
    form.reset();
    toast.success("Message sent — we'll reply soon!");
  };

  return (
    <section className="relative overflow-hidden bg-hero-glow">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            Contact
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {t("contact.title")}
          </h1>
          <p className="mt-3 text-muted-foreground">{t("contact.sub")}</p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              { icon: Mail, title: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
              {
                icon: MessageCircle,
                title: "WhatsApp",
                value: PHONE_DISPLAY,
                href: whatsappLink(),
              },
              { icon: Phone, title: "Phone", value: PHONE_DISPLAY, href: `tel:${PHONE_TEL}` },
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
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {c.title}
                  </p>
                  <p className="mt-0.5 font-medium">{c.value}</p>
                </div>
              </a>
            ))}
          </div>

          <form
            onSubmit={onSubmit}
            className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-3"
          >
            <div className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="name">{t("contact.name")} *</Label>
                <Input id="name" name="name" required placeholder="Jane Doe" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email">{t("contact.email")}</Label>
                    <span className="text-xs text-muted-foreground">({t("contact.optional")})</span>
                  </div>
                  <Input id="email" name="email" type="email" placeholder="jane@company.com" />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whatsapp">{t("contact.whatsapp")}</Label>
                    <span className="text-xs text-muted-foreground">({t("contact.optional")})</span>
                  </div>
                  <Input id="whatsapp" name="whatsapp" type="tel" placeholder="+880 1XXX-XXXXXX" />
                </div>
              </div>

              <p className="text-xs text-muted-foreground -mt-2">* {t("contact.contactHint")}</p>

              <div className="grid gap-2">
                <Label htmlFor="message">{t("contact.message")} *</Label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Tell us about your project…"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? "Sending..." : t("cta.send")}
              </Button>
              {sent && (
                <p className="rounded-md bg-primary/10 px-4 py-3 text-sm text-primary">
                  Thanks — we received your message and will get back to you soon.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
