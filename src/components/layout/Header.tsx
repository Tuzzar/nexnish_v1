import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sun, X, Languages, Search } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useI18n, type TKey } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { CommandPaletteTrigger } from "@/components/layout/CommandPalette";
import { UserMenu } from "@/components/layout/UserMenu";


const NAV: { key: TKey; to: string }[] = [
  { key: "nav.home", to: "/" },
  { key: "nav.products", to: "/products" },
  { key: "nav.services", to: "/services" },
  { key: "nav.pricing", to: "/pricing" },
  { key: "nav.tools", to: "/tools" },
  { key: "nav.blog", to: "/blog" },
  { key: "nav.portfolio", to: "/portfolio" },
  { key: "nav.about", to: "/about" },
  { key: "nav.contact", to: "/contact" },
];

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{
                className:
                  "relative rounded-md px-3 py-2 text-sm font-semibold text-foreground bg-accent/60 after:absolute after:left-3 after:right-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[image:var(--gradient-sunset)]",
              }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <CommandPaletteTrigger />
          <button
            onClick={() => (window as unknown as { openCommandPalette?: () => void }).openCommandPalette?.()}
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            onClick={() => setLang(lang === "en" ? "bn" : "en")}
            className="hidden h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
            aria-label="Toggle language"
          >
            <Languages className="h-4 w-4" />
            {lang === "en" ? "বাং" : "EN"}
          </button>
          <UserMenu />
          <button
            onClick={toggle}
            className="group relative grid h-9 w-9 place-items-center overflow-hidden rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className={`h-4 w-4 transition-all duration-500 ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`} />
            <Moon className={`absolute h-4 w-4 transition-all duration-500 ${theme === "dark" ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
          </button>
          <Button asChild size="sm" className="ml-1 hidden bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 sm:inline-flex">
            <Link to="/contact">{t("cta.getStarted")}</Link>
          </Button>
          <button
            onClick={() => setOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent lg:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background/95 backdrop-blur-xl lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                activeProps={{
                  className:
                    "rounded-md px-3 py-2.5 text-sm font-semibold text-foreground bg-accent border-l-2 border-primary",
                }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {t(item.key)}
              </Link>
            ))}
            <button
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              className="mt-2 flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Languages className="h-4 w-4" />
              {lang === "en" ? "বাংলায় দেখুন" : "Switch to English"}
            </button>
            <Button asChild className="mt-2 bg-[image:var(--gradient-sunset)] text-primary-foreground">
              <Link to="/contact" onClick={() => setOpen(false)}>{t("cta.getStarted")}</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
