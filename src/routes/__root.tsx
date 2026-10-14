import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "../lib/i18n";
import { ThemeProvider } from "../lib/theme";
import { SITE_URL } from "../lib/seo/jsonld";
import { CONTACT_EMAIL, PHONE_TEL } from "../lib/site";
import { loadCmsSnapshot } from "../lib/cms/cms.functions";
import { CmsProvider, EMPTY_SNAPSHOT } from "../lib/cms/context";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { Toaster } from "sonner";
import { RouteProgress } from "../components/layout/RouteProgress";
import { PageTransition } from "../components/layout/PageTransition";
import { MobileStickyCTA } from "../components/layout/MobileStickyCTA";
import { CommandPalette } from "../components/layout/CommandPalette";
import { WhatsAppWidget } from "../components/layout/WhatsAppWidget";
import { SmoothScroll } from "../components/layout/SmoothScroll";
import { ScrollProgress } from "../components/layout/ScrollProgress";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[image:var(--gradient-sunset)] opacity-20 blur-3xl animate-orb-drift" />
      <div
        className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-primary-glow opacity-15 blur-3xl animate-orb-drift"
        style={{ animationDelay: "-7s" }}
      />
      <div className="relative z-10 max-w-md text-center">
        <div className="relative mx-auto mb-6 grid h-32 w-32 place-items-center">
          <div className="absolute inset-0 rounded-full bg-[image:var(--gradient-sunset)] opacity-30 blur-2xl animate-glow-pulse" />
          <img
            src="/favicon.svg"
            width={88}
            height={88}
            alt="NexNish"
            className="relative drop-shadow-[0_4px_24px_rgba(242,106,31,0.45)] transition-transform duration-500 hover:scale-110"
          />
        </div>
        <h1 className="font-display text-7xl font-bold gradient-text animate-fade-in-up">404</h1>
        <h2
          className="mt-4 font-display text-xl font-semibold animate-fade-in-up"
          style={{ animationDelay: "100ms" }}
        >
          Lost in space
        </h2>
        <p
          className="mt-2 text-sm text-muted-foreground animate-fade-in-up"
          style={{ animationDelay: "200ms" }}
        >
          The page you're looking for drifted off the map. Let's get you back home.
        </p>
        <div
          className="mt-6 flex flex-wrap justify-center gap-2 animate-fade-in-up"
          style={{ animationDelay: "300ms" }}
        >
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition-all hover:opacity-90 hover:scale-[1.03]"
          >
            Go home
          </Link>
          <Link
            to="/tools"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Browse tools
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-tight">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-[image:var(--gradient-sunset)] px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Admin-editable content (CMS). Never throws — falls back to built-in content.
  loader: async () => {
    try {
      return await loadCmsSnapshot();
    } catch {
      return EMPTY_SNAPSHOT;
    }
  },
  staleTime: 60_000,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NexNish — Digital Products, Services & Tools" },
      {
        name: "description",
        content:
          "NexNish is your launchpad — premium digital products, expert web services, and free tools for creators and businesses.",
      },
      { name: "author", content: "NexNish" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:site_name", content: "NexNish" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "NexNish — Digital Products, Services & Tools" },
      {
        property: "og:description",
        content:
          "NexNish is your launchpad — premium digital products, expert web services, and free tools for creators and businesses.",
      },
      { property: "og:image", content: `${SITE_URL}/og-image-1200x630.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "NexNish — Digital Products, Services & Tools" },
      {
        name: "twitter:description",
        content:
          "NexNish is your launchpad — premium digital products, expert web services, and free tools for creators and businesses.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og-image-1200x630.png` },
      { name: "theme-color", content: "#F26A1F" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      {
        rel: "preload",
        as: "image",
        href: "/nexnish-horizontal-white-text.svg",
        type: "image/svg+xml",
        fetchPriority: "high",
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600;700&display=swap",
      },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "NexNish Blog RSS Feed",
        href: `${SITE_URL}/rss.xml`,
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "NexNish",
          url: SITE_URL,
          description:
            "NexNish is a Dhaka-based web design and development studio offering websites, digital products and free browser tools.",
          logo: `${SITE_URL}/android-chrome-512x512.png`,
          email: CONTACT_EMAIL,
          telephone: PHONE_TEL,
          founder: {
            "@type": "Person",
            name: "Ibrahim Kholilullah",
            url: "https://ibrahimkholilullah.com/",
          },
          address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: CONTACT_EMAIL,
            telephone: PHONE_TEL,
            availableLanguage: ["English", "Bengali"],
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "NexNish",
          url: SITE_URL,
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var legacy = localStorage.getItem('nexnish-theme');
                if (legacy) {
                  localStorage.removeItem('nexnish-theme');
                }
                var theme = localStorage.getItem('nexnish-theme-v2');
                if (theme === 'light') {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                } else {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                }
              } catch (e) {}
            `,
          }}
        />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Admin console routes render their own full-screen layout without the marketing chrome. */
function isAppRoute(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/admin/");
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const cmsSnapshot = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (isAppRoute(pathname)) {
    return (
      <QueryClientProvider client={queryClient}>
        <CmsProvider snapshot={cmsSnapshot}>
          <ThemeProvider>
            <I18nProvider>
              <RouteProgress />
              <Outlet />
              <Toaster />
            </I18nProvider>
          </ThemeProvider>
        </CmsProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <CmsProvider snapshot={cmsSnapshot}>
        <ThemeProvider>
          <I18nProvider>
            <SmoothScroll />
            <ScrollProgress />
            <RouteProgress />
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">
                <PageTransition>
                  <Outlet />
                </PageTransition>
              </main>
              <Footer />
            </div>
            <MobileStickyCTA />
            <CommandPalette />
            <WhatsAppWidget />
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </CmsProvider>
    </QueryClientProvider>
  );
}
