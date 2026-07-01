import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LogIn, LayoutDashboard } from "lucide-react";

export function UserMenu() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "INITIAL_SESSION") {
        setSignedIn(!!session);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn === null) return null;

  if (signedIn) {
    return (
      <Link
        to="/dashboard"
        className="hidden h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
        aria-label="Dashboard"
      >
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
    );
  }

  return (
    <Link
      to="/auth"
      className="hidden h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
      aria-label="Sign in"
    >
      <LogIn className="h-4 w-4" />
      Sign in
    </Link>
  );
}
