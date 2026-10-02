import { Link } from "@tanstack/react-router";
import { Github, Twitter, Linkedin, Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/lib/i18n";
import { NewsletterForm } from "@/components/layout/NewsletterForm";


export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border/60 bg-surface/50">
      <div className="mx-auto grid max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] grid-cols-2 gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 md:grid-cols-4 lg:px-8 xl:px-12">
        <div className="col-span-2 md:col-span-2">
          <Logo variant="footer" />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">{t("footer.tagline")}</p>
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Get updates</p>
            <NewsletterForm />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { Icon: Twitter, href: "#" },
              { Icon: Github, href: "#" },
              { Icon: Linkedin, href: "#" },
              { Icon: Mail, href: "mailto:nexnishbd@gmail.com" },
            ].map(({ Icon, href }, i) => (
              <a key={i} href={href} className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>


        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{t("footer.explore")}</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="hover:text-foreground">{t("nav.products")}</Link></li>
            <li><Link to="/services" className="hover:text-foreground">{t("nav.services")}</Link></li>
            <li><Link to="/tools" className="hover:text-foreground">{t("nav.tools")}</Link></li>
            <li><Link to="/blog" className="hover:text-foreground">{t("nav.blog")}</Link></li>
          </ul>
        </div>

        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{t("footer.company")}</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">{t("nav.about")}</Link></li>
            <li><Link to="/portfolio" className="hover:text-foreground">{t("nav.portfolio")}</Link></li>
            <li><Link to="/faq" className="hover:text-foreground">{t("nav.faq")}</Link></li>
            <li><Link to="/reviews" className="hover:text-foreground">Reviews</Link></li>
            <li><Link to="/contact" className="hover:text-foreground">{t("nav.contact")}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <p>© {new Date().getFullYear()} NexNish. {t("footer.rights")}</p>
            <span className="hidden h-3 w-px bg-border sm:inline-block" />
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              All 10 Free Tools & Edge Services Operational (99.98% Uptime)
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

      {/* Monumental Watermark Branding */}
      <div className="pointer-events-none select-none overflow-hidden pb-2 text-center">
        <span className="font-display text-[14vw] font-black tracking-tighter text-foreground/[0.025] dark:text-foreground/[0.035] leading-none block">
          NEXNISH
        </span>
      </div>
    </footer>
  );
}
