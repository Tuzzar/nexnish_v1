import { Link, useRouterState } from "@tanstack/react-router";
import {
  Menu,
  Moon,
  Sun,
  X,
  Languages,
  Search,
  ChevronDown,
  Wrench,
  Newspaper,
  Briefcase,
  Info,
  Mail,
  HelpCircle,
  Star,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useI18n, type TKey } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { CommandPaletteTrigger } from "@/components/layout/CommandPalette";
import { UserMenu } from "@/components/layout/UserMenu";

type LinkItem = { key: TKey; to: string };
type MenuItem = {
  key: TKey;
  to: string;
  icon: ComponentType<{ className?: string }>;
  desc: { en: string; bn: string };
};
type MenuGroup = { key: TKey; items: MenuItem[] };

const PRIMARY: LinkItem[] = [
  { key: "nav.products", to: "/products" },
  { key: "nav.services", to: "/services" },
  { key: "nav.pricing", to: "/pricing" },
];

const RESOURCES: MenuItem[] = [
  {
    key: "nav.tools",
    to: "/tools",
    icon: Wrench,
    desc: { en: "Free online tools", bn: "ফ্রি অনলাইন টুলস" },
  },
  {
    key: "nav.blog",
    to: "/blog",
    icon: Newspaper,
    desc: { en: "Articles & guides", bn: "আর্টিকেল ও গাইড" },
  },
  {
    key: "nav.portfolio",
    to: "/portfolio",
    icon: Briefcase,
    desc: { en: "Our recent work", bn: "আমাদের কাজ" },
  },
];

const COMPANY: MenuItem[] = [
  { key: "nav.about", to: "/about", icon: Info, desc: { en: "Our story", bn: "আমাদের গল্প" } },
  {
    key: "nav.contact",
    to: "/contact",
    icon: Mail,
    desc: { en: "Get in touch", bn: "যোগাযোগ করুন" },
  },
  {
    key: "nav.faq",
    to: "/faq",
    icon: HelpCircle,
    desc: { en: "Common questions", bn: "সাধারণ প্রশ্ন" },
  },
  {
    key: "nav.reviews",
    to: "/reviews",
    icon: Star,
    desc: { en: "Client feedback", bn: "ক্লায়েন্ট ফিডব্যাক" },
  },
];

const GROUPS: MenuGroup[] = [
  { key: "nav.resources", items: RESOURCES },
  { key: "nav.company", items: COMPANY },
];

function NavDropdown({ group }: { group: MenuGroup }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = group.items.some((i) => pathname === i.to || pathname.startsWith(i.to + "/"));

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`relative flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-foreground ${
          isActive
            ? "font-semibold text-foreground bg-accent/60 after:absolute after:left-3 after:right-6 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[image:var(--gradient-sunset)]"
            : "text-muted-foreground"
        }`}
      >
        {t(group.key)}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-1/2 top-full z-50 mt-2 w-[320px] -translate-x-1/2 animate-in fade-in-0 zoom-in-95 rounded-xl border border-border bg-popover p-2 shadow-elevated"
        >
          <div className="flex flex-col">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to || pathname.startsWith(item.to + "/");
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  role="menuitem"
                  className={`group/item flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-accent ${
                    active ? "bg-accent/60" : ""
                  }`}
                >
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-primary transition-all group-hover/item:bg-[image:var(--gradient-sunset)] group-hover/item:text-primary-foreground group-hover/item:shadow-glow">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">{t(item.key)}</span>
                    <span className="text-xs text-muted-foreground">{item.desc[lang]}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => setMounted(true), []);

  // Always show header on route navigation
  useEffect(() => {
    setIsVisible(true);
  }, [pathname]);

  // Smart scroll: hide on scroll down, reveal immediately on scroll up with hysteresis
  useEffect(() => {
    let ticking = false;
    let accumulatedDelta = 0;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const deltaY = currentScrollY - lastScrollY.current;

          // Hysteresis threshold to eliminate background flickering
          if (currentScrollY > 35) {
            setIsScrolled(true);
          } else if (currentScrollY < 15) {
            setIsScrolled(false);
          }

          // Near top: always visible
          if (currentScrollY <= 40) {
            setIsVisible(true);
            accumulatedDelta = 0;
          } else {
            // Reset accumulator on direction change
            if ((deltaY > 0 && accumulatedDelta < 0) || (deltaY < 0 && accumulatedDelta > 0)) {
              accumulatedDelta = 0;
            }
            accumulatedDelta += deltaY;

            // Require deliberate scroll distance to avoid micro-jitter
            if (accumulatedDelta > 16) {
              // Scrolling down
              setIsVisible(false);
            } else if (accumulatedDelta < -10) {
              // Scrolling up
              setIsVisible(true);
            }
          }

          lastScrollY.current = Math.max(0, currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const isHomePage = pathname === "/" || pathname === "";
  const shouldShow = isVisible || open;

  return (
    <header
      className={`sticky top-0 z-50 transition-[transform,opacity,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        isHomePage ? "-mb-16" : ""
      } ${
        shouldShow ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
      } ${
        isScrolled
          ? "border-b border-border/70 bg-background/80 shadow-soft backdrop-blur-xl"
          : isHomePage
            ? "border-b border-transparent bg-transparent backdrop-blur-none shadow-none"
            : "border-b border-border/60 bg-background/80 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Available for Projects
          </span>
        </div>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY.map((item) => (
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
          {GROUPS.map((g) => (
            <NavDropdown key={g.key} group={g} />
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <CommandPaletteTrigger />
          <button
            onClick={() =>
              (window as unknown as { openCommandPalette?: () => void }).openCommandPalette?.()
            }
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
            <Sun
              className={`h-4 w-4 transition-all duration-500 ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
            />
            <Moon
              className={`absolute h-4 w-4 transition-all duration-500 ${theme === "dark" ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
            />
          </button>
          <Button
            asChild
            size="sm"
            className="ml-1 hidden bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 sm:inline-flex"
          >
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

      {/* Mobile drawer — portal to body so header's backdrop-blur containing block doesn't clip it */}
      {mounted &&
        createPortal(
          <div
            className={`fixed inset-0 z-[100] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
            aria-hidden={!open}
            inert={!open}
          >
            {/* Backdrop */}
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className={`absolute inset-0 bg-background/60 backdrop-blur-sm transition-opacity duration-300 ${
                open ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Panel */}
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Main menu"
              className={`absolute inset-y-0 left-0 flex h-full w-[86%] max-w-[340px] flex-col border-r border-border bg-background shadow-elevated transition-transform duration-300 ease-out ${
                open ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                <Logo />
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Quick actions: search, profile, theme, language */}
              <div className="flex items-center gap-2 border-b border-border/60 px-3 py-3">
                <button
                  onClick={() => {
                    setOpen(false);
                    (
                      window as unknown as { openCommandPalette?: () => void }
                    ).openCommandPalette?.();
                  }}
                  className="grid h-10 w-10 place-items-center rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" />
                </button>
                <div className="grid h-10 w-10 place-items-center rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
                  <UserMenu />
                </div>
                <button
                  onClick={toggle}
                  className="grid h-10 w-10 place-items-center rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setLang(lang === "en" ? "bn" : "en")}
                  className="ml-auto flex h-10 items-center gap-1.5 rounded-md border border-border/60 px-3 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Toggle language"
                >
                  <Languages className="h-4 w-4" />
                  {lang === "en" ? "বাং" : "EN"}
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                  activeProps={{
                    className:
                      "block rounded-md px-3 py-2.5 text-sm font-semibold text-foreground bg-accent border-l-2 border-primary",
                  }}
                  activeOptions={{ exact: true }}
                >
                  {t("nav.home")}
                </Link>
                {PRIMARY.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                    activeProps={{
                      className:
                        "block rounded-md px-3 py-2.5 text-sm font-semibold text-foreground bg-accent border-l-2 border-primary",
                    }}
                  >
                    {t(item.key)}
                  </Link>
                ))}
                {GROUPS.map((group) => (
                  <div key={group.key} className="mt-4">
                    <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">
                      {t(group.key)}
                    </div>
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                        activeProps={{
                          className:
                            "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-semibold text-foreground bg-accent border-l-2 border-primary",
                        }}
                      >
                        <item.icon className="h-4 w-4" />
                        {t(item.key)}
                      </Link>
                    ))}
                  </div>
                ))}
              </nav>

              <div className="border-t border-border/60 p-3">
                <Button
                  asChild
                  className="w-full bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90"
                >
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    {t("cta.getStarted")}
                  </Link>
                </Button>
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </header>
  );
}
