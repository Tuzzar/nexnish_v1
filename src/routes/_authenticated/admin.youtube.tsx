import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Download,
  History,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  addMonths,
  daysBetween,
  DEFAULT_MONTHLY_PRICE,
  dueState,
  formatDate,
  formatTaka,
  nextPeriodStart,
  paidUntil,
  PAYMENT_METHODS,
  reminderMessage,
  todayIso,
  toCsv,
  toWhatsAppNumber,
  type CustomerStatus,
  type DueState,
  type YtAccount,
  type YtCustomer,
  type YtPayment,
} from "@/lib/youtube-subs";

export const Route = createFileRoute("/_authenticated/admin/youtube")({
  head: () => ({
    meta: [
      { title: "Admin · YouTube Subscriptions — NexNish" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminYoutube,
});

const QK = ["admin", "youtube"] as const;
// Stable empty arrays so memoised values don't recompute while data is loading.
const NO_ACCOUNTS: YtAccount[] = [];
const NO_CUSTOMERS: YtCustomer[] = [];
const NO_PAYMENTS: YtPayment[] = [];

type Data = { accounts: YtAccount[]; customers: YtCustomer[]; payments: YtPayment[] };

async function loadAll(): Promise<Data> {
  const [a, c, p] = await Promise.all([
    supabase.from("yt_accounts").select("*").order("label"),
    supabase.from("yt_customers").select("*").order("name"),
    supabase.from("yt_payments").select("*").order("paid_at", { ascending: false }),
  ]);
  const err = a.error ?? c.error ?? p.error;
  if (err) throw new Error(err.message);
  return { accounts: a.data ?? [], customers: c.data ?? [], payments: p.data ?? [] };
}

type Tab = "customers" | "payments" | "accounts";
type Filter = "all" | "due-soon" | "overdue" | "unpaid" | "active" | "inactive";

const DUE_BADGE: Record<DueState, { label: string; className: string }> = {
  ok: { label: "Paid", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
  "due-soon": {
    label: "Due soon",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  },
  overdue: { label: "Overdue", className: "bg-red-500/15 text-red-700 dark:text-red-400" },
  unpaid: { label: "No payment", className: "bg-red-500/15 text-red-700 dark:text-red-400" },
  inactive: { label: "Inactive", className: "bg-muted text-muted-foreground" },
};

function AdminYoutube() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        navigate({ to: "/admin" });
        return;
      }
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!roleRow);
    })();
  }, [navigate]);

  if (isAdmin === null) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page needs the <code className="rounded bg-muted px-1 text-xs">admin</code> role.
        </p>
      </div>
    );
  }
  return <Tracker />;
}

function Tracker() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: QK, queryFn: loadAll });
  const [tab, setTab] = useState<Tab>("customers");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const [editCustomer, setEditCustomer] = useState<Partial<YtCustomer> | null>(null);
  const [payFor, setPayFor] = useState<YtCustomer | null>(null);
  const [historyFor, setHistoryFor] = useState<YtCustomer | null>(null);
  const [editAccount, setEditAccount] = useState<Partial<YtAccount> | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: QK });
  const today = todayIso();

  const accounts = data?.accounts ?? NO_ACCOUNTS;
  const customers = data?.customers ?? NO_CUSTOMERS;
  const payments = data?.payments ?? NO_PAYMENTS;

  const rows = useMemo(
    () =>
      customers.map((c) => {
        const until = paidUntil(c.id, payments);
        return {
          customer: c,
          until,
          state: dueState(c, until, today),
          daysLeft: until ? daysBetween(today, until) : null,
          account: accounts.find((a) => a.id === c.account_id) ?? null,
        };
      }),
    [customers, payments, accounts, today],
  );

  const stats = useMemo(() => {
    const monthPrefix = today.slice(0, 7);
    const active = rows.filter((r) => r.customer.status === "active");
    return {
      active: active.length,
      dueSoon: rows.filter((r) => r.state === "due-soon").length,
      overdue: rows.filter((r) => r.state === "overdue" || r.state === "unpaid").length,
      collectedThisMonth: payments
        .filter((p) => p.paid_at.startsWith(monthPrefix))
        .reduce((s, p) => s + Number(p.amount), 0),
      monthlyRevenue: active.reduce((s, r) => s + Number(r.customer.monthly_price), 0),
      monthlyCost: accounts.reduce((s, a) => s + Number(a.monthly_cost), 0),
    };
  }, [rows, payments, accounts, today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (filter === "active" && r.customer.status !== "active") return false;
        if (filter === "inactive" && r.customer.status === "active") return false;
        if (filter === "overdue" && r.state !== "overdue" && r.state !== "unpaid") return false;
        if ((filter === "due-soon" || filter === "unpaid") && r.state !== filter) return false;
        if (!q) return true;
        const c = r.customer;
        return [c.name, c.phone, c.email, r.account?.label].some((v) =>
          v?.toLowerCase().includes(q),
        );
      })
      .sort((a, b) => {
        // Most urgent first: unpaid/overdue, then soonest expiry.
        const rank = { unpaid: 0, overdue: 1, "due-soon": 2, ok: 3, inactive: 4 };
        return rank[a.state] - rank[b.state] || (a.until ?? "").localeCompare(b.until ?? "");
      });
  }, [rows, filter, query]);

  const exportCsv = () => {
    const csv = toCsv([
      ["Name", "Phone", "Email", "Account", "Monthly price", "Status", "Paid until", "Days left"],
      ...rows.map((r) => [
        r.customer.name,
        r.customer.phone,
        r.customer.email,
        r.account?.label ?? "",
        Number(r.customer.monthly_price),
        r.customer.status,
        r.until,
        r.daysLeft,
      ]),
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `youtube-subscriptions-${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        to="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Admin · Private
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            YouTube Subscriptions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Customers, payments and family accounts — only admins can see this page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
            <Download /> Export CSV
          </Button>
          <Button
            onClick={() =>
              setEditCustomer({
                status: "active",
                start_date: today,
                monthly_price: DEFAULT_MONTHLY_PRICE,
              })
            }
          >
            <Plus /> Customer
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat icon={Users} label="Active customers" value={String(stats.active)} />
        <Stat
          icon={CalendarClock}
          label="Due in 5 days"
          value={String(stats.dueSoon)}
          tone={stats.dueSoon ? "amber" : undefined}
          onClick={() => {
            setTab("customers");
            setFilter("due-soon");
          }}
        />
        <Stat
          icon={AlertTriangle}
          label="Overdue / unpaid"
          value={String(stats.overdue)}
          tone={stats.overdue ? "red" : undefined}
          onClick={() => {
            setTab("customers");
            setFilter("overdue");
          }}
        />
        <Stat
          icon={Wallet}
          label="Collected this month"
          value={formatTaka(stats.collectedThisMonth)}
        />
        <Stat
          icon={Wallet}
          label="Monthly profit (est.)"
          value={formatTaka(stats.monthlyRevenue - stats.monthlyCost)}
          hint={`${formatTaka(stats.monthlyRevenue)} in − ${formatTaka(stats.monthlyCost)} cost`}
        />
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-1 border-b border-border">
        {(
          [
            ["customers", `Customers (${customers.length})`],
            ["payments", `Payments (${payments.length})`],
            ["accounts", `Family accounts (${accounts.length})`],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              tab === key
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid min-h-[30vh] place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-sm">
          <p className="font-semibold text-red-600 dark:text-red-400">Couldn't load data</p>
          <p className="mt-1 text-muted-foreground">
            {error instanceof Error ? error.message : String(error)}
          </p>
          <p className="mt-2 text-muted-foreground">
            If the tables don't exist yet, apply the migration{" "}
            <code className="rounded bg-muted px-1 text-xs">
              20261014120000_youtube_subscriptions.sql
            </code>
            .
          </p>
        </div>
      ) : tab === "customers" ? (
        <>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "All"],
                  ["due-soon", "Due soon"],
                  ["overdue", "Overdue"],
                  ["unpaid", "No payment"],
                  ["active", "Active"],
                  ["inactive", "Paused / cancelled"],
                ] as [Filter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    filter === key
                      ? "bg-[image:var(--gradient-sunset)] text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, phone, email…"
                className="pl-9"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <Empty
              text={
                customers.length
                  ? "No customers match this filter."
                  : "No customers yet — add your first one."
              }
            />
          ) : (
            <ul className="mt-4 space-y-2">
              {filtered.map(({ customer: c, until, state, daysLeft, account }) => {
                const wa = toWhatsAppNumber(c.phone);
                return (
                  <li
                    key={c.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{c.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${DUE_BADGE[state].className}`}
                        >
                          {DUE_BADGE[state].label}
                        </span>
                        {c.status !== "active" && (
                          <span className="text-xs capitalize text-muted-foreground">
                            {c.status}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {[c.phone, c.email, account?.label].filter(Boolean).join(" · ") ||
                          "No contact info"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm md:w-64">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Paid until
                        </p>
                        <p className="font-medium">{formatDate(until)}</p>
                        {daysLeft !== null && c.status === "active" && (
                          <p
                            className={`text-xs ${daysLeft < 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}
                          >
                            {daysLeft < 0 ? `${-daysLeft} days overdue` : `${daysLeft} days left`}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Monthly
                        </p>
                        <p className="font-medium">{formatTaka(Number(c.monthly_price))}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="sm" onClick={() => setPayFor(c)}>
                        <Plus /> Payment
                      </Button>
                      {wa && (
                        <Button size="sm" variant="outline" asChild>
                          <a
                            href={`https://wa.me/${wa}?text=${encodeURIComponent(reminderMessage(c, until))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Send WhatsApp reminder to ${c.name}`}
                          >
                            <MessageCircle />
                          </a>
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setHistoryFor(c)}
                        aria-label="Payment history"
                      >
                        <History />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditCustomer(c)}
                        aria-label="Edit customer"
                      >
                        <Pencil />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : tab === "payments" ? (
        <PaymentsTab payments={payments} customers={customers} onChanged={invalidate} />
      ) : (
        <AccountsTab
          accounts={accounts}
          customers={customers}
          onAdd={() => setEditAccount({ max_slots: 5, monthly_cost: 0 })}
          onEdit={setEditAccount}
        />
      )}

      {editCustomer && (
        <CustomerDialog
          initial={editCustomer}
          accounts={accounts}
          customers={customers}
          onClose={() => setEditCustomer(null)}
          onSaved={(saved, isNew) => {
            setEditCustomer(null);
            invalidate();
            if (isNew) setPayFor(saved);
          }}
        />
      )}
      {payFor && (
        <PaymentDialog
          customer={payFor}
          until={paidUntil(payFor.id, payments)}
          onClose={() => setPayFor(null)}
          onSaved={() => {
            setPayFor(null);
            invalidate();
          }}
        />
      )}
      {historyFor && (
        <HistoryDialog
          customer={historyFor}
          payments={payments.filter((p) => p.customer_id === historyFor.id)}
          onClose={() => setHistoryFor(null)}
          onChanged={invalidate}
        />
      )}
      {editAccount && (
        <AccountDialog
          initial={editAccount}
          onClose={() => setEditAccount(null)}
          onSaved={() => {
            setEditAccount(null);
            invalidate();
          }}
        />
      )}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  onClick,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint?: string;
  tone?: "amber" | "red";
  onClick?: () => void;
}) {
  const toneClass =
    tone === "red"
      ? "border-red-500/40 bg-red-500/5"
      : tone === "amber"
        ? "border-amber-500/40 bg-amber-500/5"
        : "border-border bg-card";
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left ${toneClass} ${onClick ? "transition-colors hover:border-primary/40" : ""}`}
    >
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </Comp>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/40 py-14 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function CustomerDialog({
  initial,
  accounts,
  customers,
  onClose,
  onSaved,
}: {
  initial: Partial<YtCustomer>;
  accounts: YtAccount[];
  customers: YtCustomer[];
  onClose: () => void;
  onSaved: (c: YtCustomer, isNew: boolean) => void;
}) {
  const [form, setForm] = useState(initial);
  const isNew = !initial.id;
  const set = <K extends keyof YtCustomer>(k: K, v: YtCustomer[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name?.trim()) throw new Error("Name is required");
      const payload = {
        name: form.name.trim(),
        phone: form.phone?.trim() || null,
        email: form.email?.trim() || null,
        account_id: form.account_id || null,
        monthly_price: Number(form.monthly_price) || 0,
        status: (form.status ?? "active") as CustomerStatus,
        start_date: form.start_date || todayIso(),
        notes: form.notes?.trim() || null,
      };
      const res = isNew
        ? await supabase.from("yt_customers").insert(payload).select().single()
        : await supabase
            .from("yt_customers")
            .update(payload)
            .eq("id", initial.id!)
            .select()
            .single();
      if (res.error) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: (c) => {
      toast.success(isNew ? "Customer added — now record the first payment" : "Customer updated");
      onSaved(c, isNew);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("yt_customers").delete().eq("id", initial.id!);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Customer deleted");
      onSaved(initial as YtCustomer, false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isNew ? "New customer" : "Edit customer"}</DialogTitle>
          <DialogDescription>Contact details, family account and monthly price.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Name *">
              <Input
                value={form.name ?? ""}
                onChange={(e) => set("name", e.target.value)}
                autoFocus
              />
            </Field>
          </div>
          <Field label="Phone / WhatsApp">
            <Input
              value={form.phone ?? ""}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="01XXXXXXXXX"
              inputMode="tel"
            />
          </Field>
          <Field label="Gmail (added to family)">
            <Input
              value={form.email ?? ""}
              onChange={(e) => set("email", e.target.value)}
              type="email"
            />
          </Field>
          <Field label="Family account">
            <select
              className={selectClass}
              value={form.account_id ?? ""}
              onChange={(e) => set("account_id", e.target.value || null)}
            >
              <option value="">— None —</option>
              {accounts.map((a) => {
                const used = customers.filter(
                  (c) => c.account_id === a.id && c.status === "active" && c.id !== initial.id,
                ).length;
                return (
                  <option
                    key={a.id}
                    value={a.id}
                    disabled={used >= a.max_slots && form.account_id !== a.id}
                  >
                    {a.label} ({used}/{a.max_slots})
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Monthly price (৳)">
            <Input
              type="number"
              min={0}
              value={form.monthly_price ?? 0}
              onChange={(e) => set("monthly_price", Number(e.target.value))}
            />
          </Field>
          <Field label="Status">
            <select
              className={selectClass}
              value={form.status ?? "active"}
              onChange={(e) => set("status", e.target.value)}
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </Field>
          <Field label="Start date">
            <Input
              type="date"
              value={form.start_date ?? todayIso()}
              onChange={(e) => set("start_date", e.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes">
              <Textarea
                value={form.notes ?? ""}
                onChange={(e) => set("notes", e.target.value)}
                className="min-h-16"
              />
            </Field>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {!isNew ? (
            <Button
              variant="ghost"
              className="text-red-600"
              onClick={() => {
                if (confirm(`Delete ${initial.name} and all their payments? This can't be undone.`))
                  remove.mutate();
              }}
              disabled={remove.isPending}
            >
              <Trash2 /> Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Save
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentDialog({
  customer,
  until,
  onClose,
  onSaved,
}: {
  customer: YtCustomer;
  until: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const price = Number(customer.monthly_price);
  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState(price);
  const [amountTouched, setAmountTouched] = useState(false);
  const [start, setStart] = useState(nextPeriodStart(until));
  const [paidAt, setPaidAt] = useState(todayIso());
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const end = addMonths(start, months);

  const changeMonths = (m: number) => {
    setMonths(m);
    if (!amountTouched) setAmount(price * m);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!months || months < 1) throw new Error("Months must be at least 1");
      const { error } = await supabase.from("yt_payments").insert({
        customer_id: customer.id,
        amount,
        months,
        period_start: start,
        period_end: end,
        paid_at: paidAt,
        method,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(`Payment saved — paid until ${formatDate(end)}`);
      onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Record payment — {customer.name}</DialogTitle>
          <DialogDescription>
            Currently paid until <strong>{formatDate(until)}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Months">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 6, 12].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => changeMonths(m)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                    months === m
                      ? "bg-[image:var(--gradient-sunset)] text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground"
                  }`}
                >
                  {m} {m === 1 ? "month" : "months"}
                </button>
              ))}
              <Input
                type="number"
                min={1}
                max={36}
                value={months}
                onChange={(e) => changeMonths(Math.max(1, Number(e.target.value)))}
                className="w-20"
                aria-label="Custom months"
              />
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount (৳)">
              <Input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => {
                  setAmount(Number(e.target.value));
                  setAmountTouched(true);
                }}
              />
            </Field>
            <Field label="Method">
              <select
                className={selectClass}
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Field>
            <Field label="Covers from">
              <Input
                type="date"
                value={start}
                onChange={(e) => e.target.value && setStart(e.target.value)}
              />
            </Field>
            <Field label="Covers until">
              <Input value={formatDate(end)} readOnly className="bg-muted/40" />
            </Field>
            <Field label="Paid on">
              <Input
                type="date"
                value={paidAt}
                onChange={(e) => e.target.value && setPaidAt(e.target.value)}
              />
            </Field>
            <Field label="Transaction ID (optional)">
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="TrxID"
              />
            </Field>
          </div>
          <Field label="Notes">
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} Save payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HistoryDialog({
  customer,
  payments,
  onClose,
  onChanged,
}: {
  customer: YtCustomer;
  payments: YtPayment[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("yt_payments").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Payment deleted");
      onChanged();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });
  const total = payments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Payment history — {customer.name}</DialogTitle>
          <DialogDescription>
            {payments.length} payments · {formatTaka(total)} total
          </DialogDescription>
        </DialogHeader>
        {payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No payments yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {[...payments]
              .sort((a, b) => b.period_end.localeCompare(a.period_end))
              .map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">
                      {formatTaka(Number(p.amount))} · {p.months}{" "}
                      {p.months === 1 ? "month" : "months"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(p.period_start)} → {formatDate(p.period_end)} · {p.method}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">Paid {formatDate(p.paid_at)}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete payment"
                    onClick={() => confirm("Delete this payment?") && remove.mutate(p.id)}
                  >
                    <Trash2 className="text-red-600" />
                  </Button>
                </li>
              ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PaymentsTab({
  payments,
  customers,
  onChanged,
}: {
  payments: YtPayment[];
  customers: YtCustomer[];
  onChanged: () => void;
}) {
  const [month, setMonth] = useState(todayIso().slice(0, 7));
  const list = payments.filter((p) => !month || p.paid_at.startsWith(month));
  const total = list.reduce((s, p) => s + Number(p.amount), 0);
  const byMethod = list.reduce<Record<string, number>>((acc, p) => {
    acc[p.method] = (acc[p.method] ?? 0) + Number(p.amount);
    return acc;
  }, {});
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("yt_payments").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Payment deleted");
      onChanged();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Field label="Month">
          <Input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-44"
          />
        </Field>
        <div className="text-right text-sm">
          <p className="font-display text-2xl font-bold">{formatTaka(total)}</p>
          <p className="text-xs text-muted-foreground">
            {list.length} payments
            {Object.entries(byMethod).map(([m, v]) => ` · ${m} ${formatTaka(v)}`)}
          </p>
        </div>
      </div>
      {list.length === 0 ? (
        <Empty text="No payments in this month." />
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {list.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {customers.find((c) => c.id === p.customer_id)?.name ?? "Deleted customer"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(p.paid_at)} · {p.method} · {p.months} mo → until{" "}
                  {formatDate(p.period_end)}
                  {p.reference ? ` · ${p.reference}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{formatTaka(Number(p.amount))}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Delete payment"
                  onClick={() => confirm("Delete this payment?") && remove.mutate(p.id)}
                >
                  <Trash2 className="text-red-600" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AccountsTab({
  accounts,
  customers,
  onAdd,
  onEdit,
}: {
  accounts: YtAccount[];
  customers: YtCustomer[];
  onAdd: () => void;
  onEdit: (a: YtAccount) => void;
}) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          The YouTube Premium family accounts you add customers to.
        </p>
        <Button size="sm" onClick={onAdd}>
          <Plus /> Account
        </Button>
      </div>
      {accounts.length === 0 ? (
        <Empty text="No family accounts yet." />
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => {
            const members = customers.filter((c) => c.account_id === a.id && c.status === "active");
            const full = members.length >= a.max_slots;
            return (
              <div key={a.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold">{a.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.host_email || "—"}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit(a)}
                    aria-label="Edit account"
                  >
                    <Pencil />
                  </Button>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className={full ? "font-semibold text-amber-600" : ""}>
                    {members.length}/{a.max_slots} slots {full && "· full"}
                  </span>
                  <span className="text-muted-foreground">
                    {formatTaka(Number(a.monthly_cost))}/mo
                    {a.renewal_day ? ` · renews day ${a.renewal_day}` : ""}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full ${full ? "bg-amber-500" : "bg-primary"}`}
                    style={{ width: `${Math.min(100, (members.length / a.max_slots) * 100)}%` }}
                  />
                </div>
                {members.length > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {members.map((m) => m.name).join(", ")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AccountDialog({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<YtAccount>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState(initial);
  const isNew = !initial.id;
  const set = <K extends keyof YtAccount>(k: K, v: YtAccount[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: async () => {
      if (!form.label?.trim()) throw new Error("Label is required");
      const payload = {
        label: form.label.trim(),
        host_email: form.host_email?.trim() || null,
        max_slots: Number(form.max_slots) || 5,
        renewal_day: form.renewal_day ? Number(form.renewal_day) : null,
        monthly_cost: Number(form.monthly_cost) || 0,
        notes: form.notes?.trim() || null,
      };
      const { error } = isNew
        ? await supabase.from("yt_accounts").insert(payload)
        : await supabase.from("yt_accounts").update(payload).eq("id", initial.id!);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(isNew ? "Account added" : "Account updated");
      onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("yt_accounts").delete().eq("id", initial.id!);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Account deleted — its customers are now unassigned");
      onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isNew ? "New family account" : "Edit family account"}</DialogTitle>
          <DialogDescription>A YouTube Premium family plan you add customers to.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Label *">
              <Input
                value={form.label ?? ""}
                onChange={(e) => set("label", e.target.value)}
                placeholder="Family 1"
                autoFocus
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Host Gmail">
              <Input
                value={form.host_email ?? ""}
                onChange={(e) => set("host_email", e.target.value)}
                type="email"
              />
            </Field>
          </div>
          <Field label="Member slots">
            <Input
              type="number"
              min={1}
              max={50}
              value={form.max_slots ?? 5}
              onChange={(e) => set("max_slots", Number(e.target.value))}
            />
          </Field>
          <Field label="Your cost / month (৳)">
            <Input
              type="number"
              min={0}
              value={form.monthly_cost ?? 0}
              onChange={(e) => set("monthly_cost", Number(e.target.value))}
            />
          </Field>
          <Field label="Renews on day (1–31)">
            <Input
              type="number"
              min={1}
              max={31}
              value={form.renewal_day ?? ""}
              onChange={(e) => set("renewal_day", e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes">
              <Input value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
            </Field>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {!isNew ? (
            <Button
              variant="ghost"
              className="text-red-600"
              onClick={() => confirm(`Delete ${initial.label}?`) && remove.mutate()}
              disabled={remove.isPending}
            >
              <Trash2 /> Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Save
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
