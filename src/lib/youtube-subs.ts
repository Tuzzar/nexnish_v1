import type { Database } from "@/integrations/supabase/types";

// Helpers for the admin-only YouTube Premium subscription tracker.

export type YtAccount = Database["public"]["Tables"]["yt_accounts"]["Row"];
export type YtCustomer = Database["public"]["Tables"]["yt_customers"]["Row"];
export type YtPayment = Database["public"]["Tables"]["yt_payments"]["Row"];
export type CustomerStatus = "active" | "paused" | "cancelled";

export const PAYMENT_METHODS = ["bKash", "Nagad", "Rocket", "Bank", "Cash", "Other"];
export const DUE_SOON_DAYS = 5;
/** Current selling price per month (was ৳130 until Oct 2026). */
export const DEFAULT_MONTHLY_PRICE = 150;

/** Today's date as YYYY-MM-DD in the user's local time zone. */
export function todayIso() {
  const d = new Date();
  return toIso(d);
}

function toIso(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Add calendar months, clamping to the last day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number) {
  const d = fromIso(iso);
  const day = d.getDate();
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return toIso(target);
}

export function daysBetween(fromIsoDate: string, toIsoDate: string) {
  return Math.round((fromIso(toIsoDate).getTime() - fromIso(fromIsoDate).getTime()) / 86_400_000);
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return fromIso(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTaka(n: number) {
  return `৳${Math.round(n).toLocaleString("en-IN")}`;
}

/** Latest date the customer has paid up to (null = never paid). */
export function paidUntil(customerId: string, payments: YtPayment[]) {
  let latest: string | null = null;
  for (const p of payments) {
    if (p.customer_id === customerId && (!latest || p.period_end > latest)) latest = p.period_end;
  }
  return latest;
}

export type DueState = "ok" | "due-soon" | "overdue" | "unpaid" | "inactive";

export function dueState(customer: YtCustomer, until: string | null, today = todayIso()): DueState {
  if (customer.status !== "active") return "inactive";
  if (!until) return "unpaid";
  const left = daysBetween(today, until);
  if (left < 0) return "overdue";
  if (left <= DUE_SOON_DAYS) return "due-soon";
  return "ok";
}

/** A new payment continues from the current paid-until date, or starts today if it has lapsed. */
export function nextPeriodStart(until: string | null, today = todayIso()) {
  return until && until > today ? until : today;
}

/** Normalise a Bangladeshi number to wa.me format (8801XXXXXXXXX). */
export function toWhatsAppNumber(phone: string | null) {
  if (!phone) return null;
  let n = phone.replace(/\D/g, "");
  if (n.startsWith("01") && n.length === 11) n = `88${n}`;
  return n.length >= 10 ? n : null;
}

export function reminderMessage(customer: YtCustomer, until: string | null) {
  const price = formatTaka(Number(customer.monthly_price));
  if (until && until >= todayIso()) {
    return `আসসালামু আলাইকুম ${customer.name}, আপনার YouTube Premium সাবস্ক্রিপশন ${formatDate(until)} তারিখে শেষ হবে। চালু রাখতে মাসিক ${price} পেমেন্ট করুন। ধন্যবাদ — NexNish`;
  }
  return `আসসালামু আলাইকুম ${customer.name}, আপনার YouTube Premium সাবস্ক্রিপশনের মেয়াদ ${until ? `${formatDate(until)} তারিখে ` : ""}শেষ হয়েছে। চালু রাখতে মাসিক ${price} পেমেন্ট করুন। ধন্যবাদ — NexNish`;
}

/** Build a CSV string (Excel/Google Sheets friendly, UTF-8 BOM for Bangla). */
export function toCsv(rows: (string | number | null)[][]) {
  const esc = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(esc).join(",")).join("\n");
}
