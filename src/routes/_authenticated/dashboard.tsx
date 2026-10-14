import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Loader2,
  MessageCircle,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader, StatCard } from "@/components/admin/AdminShell";
import { useAdminBadges, useAdminSession } from "@/lib/admin";
import {
  addMonths,
  daysBetween,
  fetchYoutubeData,
  formatDate,
  formatTaka,
  needsAttention,
  reminderMessage,
  todayIso,
  toWhatsAppNumber,
  YT_QUERY_KEY,
} from "@/lib/youtube-subs";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [{ title: "Overview — NexNish Admin" }, { name: "robots", content: "noindex" }],
  }),
  component: Overview,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Overview() {
  const { data: session } = useAdminSession();
  const { data: counts } = useAdminBadges(true);
  const { data: yt, isLoading } = useQuery({
    queryKey: YT_QUERY_KEY,
    queryFn: fetchYoutubeData,
    staleTime: 30_000,
  });
  const today = todayIso();

  const summary = useMemo(() => {
    if (!yt) return null;
    const active = yt.customers.filter((c) => c.status === "active");
    const thisMonth = today.slice(0, 7);
    // Collections for the last 6 calendar months (oldest first).
    const months = Array.from({ length: 6 }, (_, i) =>
      addMonths(`${thisMonth}-01`, i - 5).slice(0, 7),
    );
    const byMonth = months.map((m) => ({
      month: m,
      total: yt.payments
        .filter((p) => p.paid_at.startsWith(m))
        .reduce((s, p) => s + Number(p.amount), 0),
    }));
    const revenue = active.reduce((s, c) => s + Number(c.monthly_price), 0);
    const cost = yt.accounts.reduce((s, a) => s + Number(a.monthly_cost), 0);
    const attention = needsAttention(yt, today);
    return {
      active: active.length,
      collected: byMonth[byMonth.length - 1].total,
      profit: revenue - cost,
      revenue,
      cost,
      overdue: attention.filter((r) => r.state !== "due-soon").length,
      attention: attention.slice(0, 6),
      recent: yt.payments.slice(0, 6),
      byMonth,
      customerName: (id: string) =>
        yt.customers.find((c) => c.id === id)?.name ?? "Deleted customer",
    };
  }, [yt, today]);

  const name = session?.user?.email?.split("@")[0] ?? "";
  const maxMonth = Math.max(1, ...(summary?.byMonth.map((m) => m.total) ?? [1]));

  return (
    <div>
      <PageHeader
        title={`${greeting()}${name ? `, ${name}` : ""}`}
        description={new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      />

      {isLoading || !summary ? (
        <div className="grid min-h-[30vh] place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard icon={Users} label="Active subscribers" value={String(summary.active)} />
            <StatCard
              icon={Wallet}
              label="Collected this month"
              value={formatTaka(summary.collected)}
            />
            <StatCard
              icon={TrendingUp}
              label="Monthly profit (est.)"
              value={formatTaka(summary.profit)}
              hint={`${formatTaka(summary.revenue)} in − ${formatTaka(summary.cost)} cost`}
            />
            <StatCard
              icon={AlertTriangle}
              label="Overdue / unpaid"
              value={String(summary.overdue)}
              tone={summary.overdue ? "red" : "green"}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            {/* Needs attention */}
            <Panel
              className="lg:col-span-3"
              title="Needs attention"
              action={
                <Link
                  to="/admin/youtube"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  All customers →
                </Link>
              }
            >
              {summary.attention.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Everyone is paid up. 🎉
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {summary.attention.map(({ customer: c, until, state }) => {
                    const wa = toWhatsAppNumber(c.phone);
                    const days = until ? daysBetween(today, until) : null;
                    return (
                      <li key={c.id} className="flex items-center gap-3 py-3">
                        <div
                          className={`h-2 w-2 shrink-0 rounded-full ${state === "due-soon" ? "bg-amber-500" : "bg-red-500"}`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{c.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {state === "unpaid"
                              ? "No payment recorded"
                              : days !== null && days < 0
                                ? `Expired ${formatDate(until)} · ${-days} days ago`
                                : `Expires ${formatDate(until)} · in ${days} days`}
                          </p>
                        </div>
                        {wa ? (
                          <a
                            href={`https://wa.me/${wa}?text=${encodeURIComponent(reminderMessage(c, until))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:border-primary/40"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> Remind
                          </a>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">No phone</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            {/* Collections chart */}
            <Panel className="lg:col-span-2" title="Collections — last 6 months">
              <div className="flex h-44 items-end gap-2 pt-4">
                {summary.byMonth.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                      {m.total ? formatTaka(m.total) : ""}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-primary/80"
                      style={{ height: `${Math.max(2, (m.total / maxMonth) * 120)}px` }}
                      title={`${m.month}: ${formatTaka(m.total)}`}
                    />
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(`${m.month}-01T00:00:00`).toLocaleDateString("en-GB", {
                        month: "short",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>

            {/* Recent payments */}
            <Panel className="lg:col-span-3" title="Recent payments">
              {summary.recent.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No payments yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {summary.recent.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {summary.customerName(p.customer_id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(p.paid_at)} · {p.months} mo · {p.method}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">
                        {formatTaka(Number(p.amount))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Content */}
            <Panel className="lg:col-span-2" title="Content">
              <div className="space-y-2">
                <QuickLink
                  to="/admin/blog"
                  icon={FileText}
                  title="Blog posts"
                  detail={`${counts?.publishedPosts ?? "–"} published · ${counts?.draftPosts ?? "–"} drafts`}
                />
                <QuickLink
                  to="/admin/reviews"
                  icon={Star}
                  title="Reviews"
                  detail={`${counts?.pendingReviews ?? "–"} waiting for approval`}
                />
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function Panel({
  title,
  action,
  className = "",
  children,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-border bg-background p-5 shadow-sm ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function QuickLink({
  to,
  icon: Icon,
  title,
  detail,
}: {
  to: string;
  icon: typeof FileText;
  title: string;
  detail: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:border-primary/40"
    >
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
