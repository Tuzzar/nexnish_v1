import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Search, Phone, ShieldCheck, ShieldAlert, ShieldQuestion, Loader2, Info,
  Package, CheckCircle2, XCircle, AlertTriangle,
} from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { checkCourierFraud } from "@/lib/courier/check.functions";
import type { FraudCheckResult, ProviderResult } from "@/lib/courier/types";

export const Route = createFileRoute("/tools/courier-check")({
  head: () => ({
    meta: [
      { title: "Courier Fraud Check (BD) — NexNish" },
      {
        name: "description",
        content:
          "Bangladesh courier fraud checker — Pathao, Steadfast, RedX, Paperfly, Sundarban, eCourier theke real-time parcel history.",
      },
    ],
  }),
  component: CourierCheck,
});

function riskOf(total: number, rate: number) {
  if (total === 0) return { label: "UNKNOWN", tone: "muted" as const, Icon: ShieldQuestion };
  if (rate >= 80) return { label: "LOW RISK", tone: "good" as const, Icon: ShieldCheck };
  if (rate >= 50) return { label: "MEDIUM RISK", tone: "warn" as const, Icon: ShieldAlert };
  return { label: "HIGH RISK", tone: "bad" as const, Icon: ShieldAlert };
}

const toneClasses = {
  good: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  warn: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  bad: "border-red-500/30 bg-red-500/10 text-red-400",
  muted: "border-border bg-muted/40 text-muted-foreground",
};

function CourierCheck() {
  const [phone, setPhone] = useState("");
  const checkFn = useServerFn(checkCourierFraud);

  const mutation = useMutation({
    mutationFn: (clean: string) => checkFn({ data: { phone: clean } }),
    onError: (e: Error) => toast.error(e.message || "Check failed"),
  });

  const onCheck = () => {
    const clean = phone.replace(/\D/g, "").replace(/^88/, "");
    if (!/^01[3-9]\d{8}$/.test(clean)) {
      toast.error("Valid 11-digit BD number din (01XXXXXXXXX)");
      return;
    }
    mutation.mutate(clean);
  };

  const result: FraudCheckResult | undefined = mutation.data;
  const risk = result ? riskOf(result.total, result.rate) : null;
  const loading = mutation.isPending;

  return (
    <ToolShell
      title="Courier Fraud Check (BD)"
      description="Bangladesh er sob major courier (Pathao, Steadfast, RedX, Paperfly, Sundarban, eCourier) theke phone number er parcel history check koro."
    >
      {result?.mode === "demo" && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-300 sm:text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <span className="font-semibold">Demo mode:</span> kono courier API key configure kora nai, tai sample data dekhasse. API keys add korar pore live data ashbe.
          </p>
        </div>
      )}

      <div className="space-y-3">
        <Label htmlFor="phone">Phone number</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="phone"
              inputMode="numeric"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onCheck()}
              className="pl-10"
              maxLength={14}
            />
          </div>
          <Button
            onClick={onCheck}
            disabled={loading}
            className="bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 sm:w-40"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span className="ml-2">{loading ? "Checking..." : "Check Now"}</span>
          </Button>
        </div>
      </div>

      {result && risk && (
        <div className="mt-8 space-y-6">
          <div className={`rounded-2xl border p-5 ${toneClasses[risk.tone]}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <risk.Icon className="h-7 w-7" />
                <div>
                  <div className="text-xs uppercase tracking-wider opacity-80">Risk Level</div>
                  <div className="font-display text-xl font-bold">{risk.label}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wider opacity-80">Success Rate</div>
                <div className="font-display text-2xl font-bold">{result.rate}%</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <Stat icon={Package} label="Total" value={result.total} />
              <Stat icon={CheckCircle2} label="Success" value={result.success} />
              <Stat icon={XCircle} label="Cancelled" value={result.cancelled} />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="border-b border-border bg-muted/30 px-4 py-3 text-sm font-semibold">
              Per-courier breakdown
            </div>
            <div className="divide-y divide-border">
              {result.couriers.map((c) => (
                <CourierRow key={c.name} c={c} />
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Phone: <span className="font-mono text-foreground">{result.phone}</span>
            {result.mode === "demo" && " · demo"}
          </p>
        </div>
      )}
    </ToolShell>
  );
}

function CourierRow({ c }: { c: ProviderResult }) {
  const rate = c.total === 0 ? 0 : Math.round((c.success / c.total) * 100);

  if (c.status === "unconfigured") {
    return (
      <div className="flex items-center gap-3 px-4 py-3 text-sm">
        <div className="w-24 shrink-0 font-medium">{c.name}</div>
        <div className="flex-1 text-xs text-muted-foreground">API key not configured</div>
        <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
          Not setup
        </span>
      </div>
    );
  }

  if (c.status === "error") {
    return (
      <div className="flex items-center gap-3 px-4 py-3 text-sm">
        <div className="w-24 shrink-0 font-medium">{c.name}</div>
        <div className="flex-1 text-xs text-amber-400">
          <AlertTriangle className="inline h-3 w-3" /> {c.message ?? "Unavailable"}
        </div>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-400">
          Error
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 text-sm">
      <div className="w-24 shrink-0 font-medium">{c.name}</div>
      <div className="flex-1">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-[image:var(--gradient-sunset)]"
            style={{ width: `${rate}%` }}
          />
        </div>
      </div>
      <div className="w-44 shrink-0 text-right text-xs text-muted-foreground">
        <span className="text-foreground">{c.total}</span> parcel ·{" "}
        <span className="text-emerald-400">{c.success} ok</span> ·{" "}
        <span className="text-red-400">{c.cancelled} cancel</span>
      </div>
      <div className="w-12 shrink-0 text-right font-semibold">{rate}%</div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: number }) {
  return (
    <div className="rounded-xl bg-background/40 p-3">
      <Icon className="mx-auto h-4 w-4 opacity-70" />
      <div className="mt-1 font-display text-lg font-bold text-foreground">{value}</div>
      <div className="text-[10px] uppercase tracking-wider opacity-70">{label}</div>
    </div>
  );
}
