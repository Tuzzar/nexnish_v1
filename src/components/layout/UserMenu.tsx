import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, LayoutDashboard } from "lucide-react";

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

  if (signedIn === null) {
    return <span className="h-9 w-9" aria-hidden />;
  }

  const to = signedIn ? "/dashboard" : "/admin";
  const label = signedIn ? "Dashboard" : "Admin";
  const Icon = signedIn ? LayoutDashboard : User;

  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="group relative grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
    >
      <span
        className={`absolute inset-0 rounded-full transition-opacity ${
          signedIn
            ? "bg-[image:var(--gradient-sunset)] opacity-100"
            : "bg-transparent opacity-0 group-hover:opacity-100 group-hover:bg-accent"
        }`}
        aria-hidden
      />
      <Icon className={`relative h-4 w-4 ${signedIn ? "text-primary-foreground" : ""}`} />
      {signedIn && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background"
          aria-hidden
        />
      )}
    </Link>
  );
}
