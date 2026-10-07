import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

export function MobileStickyCTA() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide on contact page (already there) and tool sub-pages (focus mode)
  if (pathname === "/contact" || pathname.startsWith("/tools/")) return null;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-3 bottom-3 z-40 sm:hidden transition-all duration-300 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <Link
        to="/contact"
        className="flex items-center justify-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow"
      >
        Start your project
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
