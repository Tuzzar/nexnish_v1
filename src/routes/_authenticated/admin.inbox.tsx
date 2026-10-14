import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Download, Inbox, Loader2, Mail, MessageCircle, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { SetupNotice } from "@/components/admin/cms/SetupNotice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toCsv } from "@/lib/youtube-subs";
import { cmsIsSetUp } from "@/lib/cms/admin";

export const Route = createFileRoute("/_authenticated/admin/inbox")({
  head: () => ({
    meta: [{ title: "Inbox — NexNish Admin" }, { name: "robots", content: "noindex" }],
  }),
  component: InboxPage,
});

type Message = { id: string; name: string; email: string; message: string; created_at: string };
type Subscriber = { id: string; email: string; created_at: string; confirmed_at: string | null };

const INBOX_KEY = ["admin", "inbox"] as const;

async function loadInbox() {
  // Admin read access to these tables comes with the CMS setup SQL. Without it Supabase
  // returns no rows (not an error), so check the setup explicitly.
  if (!(await cmsIsSetUp())) return { needsSetup: true, messages: [], subscribers: [] };
  const [m, s] = await Promise.all([
    supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }),
    supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
  ]);
  if (m.error?.code === "42501" || s.error?.code === "42501") {
    return { needsSetup: true, messages: [], subscribers: [] };
  }
  const err = m.error ?? s.error;
  if (err) throw new Error(err.message);
  return {
    needsSetup: false,
    messages: (m.data ?? []) as Message[],
    subscribers: (s.data ?? []) as Subscriber[],
  };
}

/** The contact form stores "[Contact: Email: x | WhatsApp: y]" above the message body. */
function parseMessage(m: Message) {
  const header = m.message.match(/^\[Contact: ([^\]]*)\]\s*/);
  const email =
    header?.[1].match(/Email:\s*([^\s|]+)/)?.[1] ??
    (m.email.includes("@") ? m.email.split(" ")[0] : null);
  const whatsapp = header?.[1].match(/WhatsApp:\s*([+\d\s-]+)/)?.[1]?.replace(/\D/g, "") ?? null;
  return { body: header ? m.message.slice(header[0].length) : m.message, email, whatsapp };
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InboxPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: INBOX_KEY, queryFn: loadInbox });
  const [tab, setTab] = useState<"messages" | "subscribers">("messages");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const remove = useMutation({
    mutationFn: async ({
      table,
      id,
    }: {
      table: "contact_submissions" | "newsletter_subscribers";
      id: string;
    }) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: INBOX_KEY });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const q = query.trim().toLowerCase();
  const messages = useMemo(
    () =>
      (data?.messages ?? []).filter(
        (m) => !q || [m.name, m.email, m.message].some((v) => v.toLowerCase().includes(q)),
      ),
    [data, q],
  );
  const subscribers = useMemo(
    () => (data?.subscribers ?? []).filter((s) => !q || s.email.toLowerCase().includes(q)),
    [data, q],
  );

  const exportSubscribers = () => {
    const csv = toCsv([
      ["Email", "Subscribed"],
      ...subscribers.map((s) => [s.email, s.created_at.slice(0, 10)]),
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div>
      <PageHeader
        title="Inbox"
        description="Messages from the contact form and newsletter sign-ups."
        actions={
          tab === "subscribers" && (
            <Button variant="outline" onClick={exportSubscribers} disabled={!subscribers.length}>
              <Download /> Export CSV
            </Button>
          )
        }
      />

      {data?.needsSetup ? (
        <SetupNotice />
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1 rounded-lg border border-border bg-background p-1">
              {(
                [
                  ["messages", `Messages (${data?.messages.length ?? 0})`, Inbox],
                  ["subscribers", `Subscribers (${data?.subscribers.length ?? 0})`, Users],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                    tab === key
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="pl-9"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid min-h-[30vh] place-items-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="text-sm text-red-600">
              {error instanceof Error ? error.message : String(error)}
            </p>
          ) : tab === "messages" ? (
            messages.length === 0 ? (
              <Empty text="No messages yet." />
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                {messages.map((m) => {
                  const p = parseMessage(m);
                  const open = openId === m.id;
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : m.id)}
                        aria-expanded={open}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/40"
                      >
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="truncate text-sm font-semibold">{m.name}</p>
                            <span className="shrink-0 text-[11px] text-muted-foreground">
                              {formatWhen(m.created_at)}
                            </span>
                          </div>
                          <p
                            className={`text-sm text-muted-foreground ${open ? "whitespace-pre-wrap" : "truncate"}`}
                          >
                            {p.body}
                          </p>
                        </div>
                      </button>
                      {open && (
                        <div className="flex flex-wrap gap-2 px-4 pb-4 pl-16">
                          {p.email && (
                            <Button size="sm" variant="outline" asChild>
                              <a
                                href={`mailto:${p.email}?subject=${encodeURIComponent("Re: your message to NexNish")}`}
                              >
                                <Mail /> {p.email}
                              </a>
                            </Button>
                          )}
                          {p.whatsapp && (
                            <Button size="sm" variant="outline" asChild>
                              <a
                                href={`https://wa.me/${p.whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <MessageCircle /> WhatsApp
                              </a>
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600"
                            onClick={() =>
                              confirm(`Delete the message from ${m.name}?`) &&
                              remove.mutate({ table: "contact_submissions", id: m.id })
                            }
                          >
                            <Trash2 /> Delete
                          </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )
          ) : subscribers.length === 0 ? (
            <Empty text="No subscribers yet." />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
              {subscribers.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.email}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Subscribed {formatWhen(s.created_at)}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${s.email}`}
                    onClick={() =>
                      confirm(`Remove ${s.email}?`) &&
                      remove.mutate({ table: "newsletter_subscribers", id: s.id })
                    }
                  >
                    <Trash2 className="text-red-600" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-background py-14 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
