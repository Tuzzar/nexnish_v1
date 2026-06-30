import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import logoDarkPreload from "@/assets/brand/nexnish-logo-dark.webp?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "../lib/i18n";
import { ThemeProvider } from "../lib/theme";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { Toaster } from "sonner";
import { SplashLoader } from "../components/brand/SplashLoader";
import { RouteProgress } from "../components/layout/RouteProgress";
import { PageTransition } from "../components/layout/PageTransition";
import { MobileStickyCTA } from "../components/layout/MobileStickyCTA";
import { CommandPalette } from "../components/layout/CommandPalette";
import { WhatsAppWidget } from "../components/layout/WhatsAppWidget";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[image:var(--gradient-sunset)] opacity-20 blur-3xl animate-orb-drift" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-primary-glow opacity-15 blur-3xl animate-orb-drift" style={{ animationDelay: "-7s" }} />
      <div className="relative z-10 max-w-md text-center">
        <div className="relative mx-auto mb-6 grid h-32 w-32 place-items-center">
          <div className="absolute inset-0 rounded-full bg-[image:var(--gradient-sunset)] opacity-30 blur-2xl animate-glow-pulse" />
          <svg viewBox="0 0 80 80" width="110" height="110" className="relative">
            <defs>
              <linearGradient id="nn-404-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="oklch(0.74 0.19 50)" />
                <stop offset="100%" stopColor="oklch(0.8 0.17 65)" />
              </linearGradient>
            </defs>
            <path
              d="M16 64 L16 16 L28 16 L52 50 L52 16 L64 16 L64 64 L52 64 L28 30 L28 64 Z"
              fill="none"
              stroke="url(#nn-404-g)"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="nn-draw"
            />
          </svg>
        </div>
        <h1 className="font-display text-7xl font-bold gradient-text animate-fade-in-up">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold animate-fade-in-up" style={{ animationDelay: "100ms" }}>Lost in space</h2>
        <p className="mt-2 text-sm text-muted-foreground animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          The page you're looking for drifted off the map. Let's get you back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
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
      { property: "og:site_name", content: "NexNish" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "NexNish — Digital Products, Services & Tools" },
      { name: "twitter:title", content: "NexNish — Digital Products, Services & Tools" },
      { name: "description", content: "Nexnish is a web application that simplifies project creation and management." },
      { property: "og:description", content: "Nexnish is a web application that simplifies project creation and management." },
      { name: "twitter:description", content: "Nexnish is a web application that simplifies project creation and management." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/043c61c5-169a-4c3b-aed4-e8af94feda72/id-preview-790743d9--3d176286-65c7-4e56-a2f0-253d927ffb72.lovable.app-1782390694214.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/043c61c5-169a-4c3b-aed4-e8af94feda72/id-preview-790743d9--3d176286-65c7-4e56-a2f0-253d927ffb72.lovable.app-1782390694214.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/webp", href: "/favicon.webp" },
      { rel: "apple-touch-icon", href: "/favicon.webp" },
      { rel: "preload", as: "image", href: logoDarkPreload, type: "image/webp", fetchPriority: "high" },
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
        href: "https://nexnish.lovable.app/rss.xml",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "NexNish",
          url: "https://nexnish.lovable.app",
          description: "Digital products, web services and free tools.",
          logo: "https://nexnish.lovable.app/favicon.webp",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "NexNish",
          url: "https://nexnish.lovable.app",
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
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <SplashLoader />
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
    </QueryClientProvider>
  );
}
