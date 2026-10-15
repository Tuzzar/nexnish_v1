import { Link } from "@tanstack/react-router";
import { Facebook, Github, Instagram, Linkedin, Mail, Twitter, Youtube } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/lib/i18n";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { useContact } from "@/lib/cms/context";
import { useCms } from "@/lib/cms/context";
import { LEGAL_LINKS } from "@/components/legal/LegalPage";

export function Footer() {
  const { t } = useI18n();
  const contact = useContact();
  const { tools } = useCms();
  return (
    <footer className="border-t border-border/60 bg-surface/50">
      <div className="mx-auto grid max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] grid-cols-2 gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 md:grid-cols-4 lg:px-8 xl:px-12">
        <div className="col-span-2 md:col-span-2">
          <Logo variant="footer" />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">{t("footer.tagline")}</p>
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Get updates
            </p>
            <NewsletterForm />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { Icon: Facebook, href: contact.facebook, label: "Facebook" },
              { Icon: Instagram, href: contact.instagram, label: "Instagram" },
              { Icon: Linkedin, href: contact.linkedin, label: "LinkedIn" },
              { Icon: Youtube, href: contact.youtube, label: "YouTube" },
              { Icon: Twitter, href: contact.twitter, label: "X / Twitter" },
              { Icon: Github, href: contact.github, label: "GitHub" },
              { Icon: Mail, href: `mailto:${contact.email}`, label: "Email" },
            ]
              .filter((s) => s.href)
              .map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
          </div>
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{t("footer.explore")}</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/products" className="hover:text-foreground">
                {t("nav.products")}
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-foreground">
                {t("nav.services")}
              </Link>
            </li>
            <li>
              <Link to="/tools" className="hover:text-foreground">
                {t("nav.tools")}
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-foreground">
                {t("nav.blog")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{t("footer.company")}</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-foreground">
                {t("nav.about")}
              </Link>
            </li>
            <li>
              <Link to="/portfolio" className="hover:text-foreground">
                {t("nav.portfolio")}
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-foreground">
                {t("nav.faq")}
              </Link>
            </li>
            <li>
              <Link to="/reviews" className="hover:text-foreground">
                Reviews
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                {t("nav.contact")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 pt-5 pb-24 text-center text-xs text-muted-foreground sm:flex-row sm:text-left sm:px-6 sm:py-5 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <p>
              © {new Date().getFullYear()} NexNish. {t("footer.rights")}
            </p>
            <span className="hidden h-3 w-px bg-border sm:inline-block" />
            <nav aria-label="Legal" className="flex flex-wrap items-center gap-3">
              {LEGAL_LINKS.map((l) => (
                <Link key={l.to} to={l.to} className="hover:text-foreground">
                  {l.label}
                </Link>
              ))}
            </nav>
            <span className="hidden h-3 w-px bg-border sm:inline-block" />
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              All {tools.length} free tools run 100% in your browser
            </span>
          </div>
          <p>
            Designed & Developed by{" "}
            <a
              href="https://ibrahimkholilullah.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground transition-colors hover:text-primary"
            >
              Ibrahim Kholilullah
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
