import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  User as UserIcon,
  Shield,
  FileText,
  LogOut,
  Mail,
  Calendar,
  Loader2,
  ArrowRight,
  Star,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — NexNish" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

interface Profile {
  email: string;
  id: string;
  createdAt: string;
}

function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      if (data.user) {
        setProfile({
          email: data.user.email ?? "—",
          id: data.user.id,
          createdAt: data.user.created_at,
        });
        const isSuperAdminEmail =
          data.user.email?.toLowerCase() === "ibrahimkholilullah321@gmail.com";
        const { data: roleRow } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .eq("role", "admin")
          .maybeSingle();
        setIsAdmin(isSuperAdminEmail || !!roleRow);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/admin", replace: true });
  }

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!profile) return null;

  const joined = new Date(profile.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Dashboard
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your NexNish account and workspace.
          </p>
        </div>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent disabled:opacity-70"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          Sign out
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-elevated lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[image:var(--gradient-sunset)] text-primary-foreground">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Your profile</p>
              {isAdmin ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  <Shield className="h-3 w-3" /> Admin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Member
                </span>
              )}
            </div>
          </div>

          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="truncate font-medium">{profile.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Joined</dt>
                <dd className="font-medium">{joined}</dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Quick actions */}
        <div className="grid gap-4 lg:col-span-2">
          {isAdmin && (
            <>
              <ActionCard
                to="/admin/blog"
                icon={<FileText className="h-5 w-5" />}
                title="Manage Blog Posts"
                description="Create, edit, publish and delete articles."
                accent
              />
              <ActionCard
                to="/admin/reviews"
                icon={<Star className="h-5 w-5" />}
                title="Moderate Reviews"
                description="Approve, feature, or remove client testimonials."
                accent
              />
              <ActionCard
                to="/admin/youtube"
                icon={<Youtube className="h-5 w-5" />}
                title="YouTube Subscriptions"
                description="Customers, payments, due dates and family accounts."
                accent
              />
            </>
          )}
          <ActionCard
            to="/tools"
            icon={<ArrowRight className="h-5 w-5" />}
            title="Explore Tools"
            description="All free NexNish tools in one place."
          />
          <ActionCard
            to="/contact"
            icon={<Mail className="h-5 w-5" />}
            title="Contact Support"
            description="Need help? Send us a message."
          />
        </div>
      </div>
    </div>
  );
}

function ActionCard({
  to,
  icon,
  title,
  description,
  accent,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`group flex items-center gap-4 rounded-3xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-elevated ${
        accent
          ? "border-primary/30 bg-primary/5"
          : "border-border bg-card"
      }`}
    >
      <div
        className={`grid h-11 w-11 place-items-center rounded-2xl ${
          accent
            ? "bg-[image:var(--gradient-sunset)] text-primary-foreground"
            : "bg-accent text-foreground"
        }`}
      >
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-display text-base font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
