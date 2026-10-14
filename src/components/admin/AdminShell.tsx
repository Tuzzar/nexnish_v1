import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldAlert,
  Star,
  Sun,
  X,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/lib/theme";
import { useAdminBadges, useAdminSession } from "@/lib/admin";
import { fetchYoutubeData, needsAttention, YT_QUERY_KEY } from "@/lib/youtube-subs";
import { COLLECTION_DEFS } from "@/lib/cms/registry";
import { getIcon } from "@/lib/cms/icons";

type NavItem = { to: string; label: string; icon: LucideIcon; badge?: number; exact?: boolean };

/** Full-screen admin application layout: sidebar navigation, top bar and content area. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { data: session, isLoading } = useAdminSession();
  const isAdmin = !!session?.isAdmin;
  const { data: badges } = useAdminBadges(isAdmin);
  const { data: yt } = useQuery({
    queryKey: YT_QUERY_KEY,
    queryFn: fetchYoutubeData,
    staleTime: 30_000,
    enabled: isAdmin,
  });
  const ytOverdue = yt
    ? needsAttention(yt).filter((r) => r.state === "overdue" || r.state === "unpaid").length
    : 0;
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Close the mobile drawer on navigation.
  useEffect(() => setOpen(false), [pathname]);

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) return <AccessDenied email={session?.user?.email} />;

  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: "General",
      items: [{ to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true }],
    },
    {
      title: "Sales",
      items: [{ to: "/admin/youtube", label: "YouTube Premium", icon: Youtube, badge: ytOverdue }],
    },
    {
      title: "Website",
      items: [
        ...COLLECTION_DEFS.map((d) => ({
          to: `/admin/content/${d.key}`,
          label: d.label,
          icon: getIcon(d.icon),
        })),
        { to: "/admin/blog", label: "Blog posts", icon: FileText, badge: badges?.draftPosts },
        { to: "/admin/reviews", label: "Reviews", icon: Star, badge: badges?.pendingReviews },
      ],
    },
    {
      title: "Workspace",
      items: [
        { to: "/admin/inbox", label: "Inbox", icon: Inbox },
        { to: "/admin/settings", label: "Settings", icon: Settings },
      ],
    },
  ];

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
        <img src="/favicon.svg" alt="" width={28} height={28} />
        <div className="leading-tight">
          <p className="font-display text-sm font-bold">NexNish</p>
          <p className="text-[11px] text-muted-foreground">Admin console</p>
        </div>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((s) => (
          <div key={s.title}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {s.title}
            </p>
            <ul className="space-y-0.5">
              {s.items.map((item) => {
                const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {!!item.badge && (
                        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-primary-foreground">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ExternalLink className="h-4 w-4" /> View website
        </a>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-background lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-border bg-background shadow-xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-muted-foreground hover:bg-accent"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <TopBar email={session?.user?.email ?? ""} onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

function TopBar({ email, onMenu }: { email: string; onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/admin", replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-md p-2 text-muted-foreground hover:bg-accent lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex flex-1 items-center gap-2 lg:hidden">
        <img src="/favicon.svg" alt="" width={22} height={22} />
        <span className="font-display text-sm font-bold">NexNish Admin</span>
      </div>
      <div className="hidden flex-1 lg:block" />
      <button
        type="button"
        onClick={toggle}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <div className="flex items-center gap-2.5 border-l border-border pl-3">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-[image:var(--gradient-sunset)] text-xs font-bold text-primary-foreground">
          {email.charAt(0).toUpperCase() || "A"}
        </div>
        <div className="hidden min-w-0 leading-tight sm:block">
          <p className="max-w-48 truncate text-sm font-medium">{email}</p>
          <p className="text-[11px] text-muted-foreground">Administrator</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}

function AccessDenied({ email }: { email?: string | null }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <div className="max-w-md text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {email ? `${email} is signed in` : "You're signed in"} but doesn't have the{" "}
          <code className="rounded bg-muted px-1 text-xs">admin</code> role.
        </p>
        <button
          type="button"
          onClick={async () => {
            qc.clear();
            await supabase.auth.signOut();
            navigate({ to: "/admin", replace: true });
          }}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/40"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}

/** Consistent page title row used by every admin page. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** KPI tile used on admin pages. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: "amber" | "red" | "green";
  onClick?: () => void;
}) {
  const toneClass = {
    red: "bg-red-500/10 text-red-600 dark:text-red-400",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    green: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  }[tone ?? "green"];
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex items-start gap-3 rounded-xl border border-border bg-background p-4 text-left shadow-sm ${
        onClick ? "transition-colors hover:border-primary/40" : ""
      }`}
    >
      <div
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tone ? toneClass : "bg-primary/10 text-primary"}`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 font-display text-xl font-bold tabular-nums">{value}</p>
        {hint && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{hint}</p>}
      </div>
    </Comp>
  );
}
