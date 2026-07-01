import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Loader2,
  Check,
  X,
  Star as StarIcon,
  Trash2,
  ArrowLeft,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import {
  listAllReviews,
  moderateReview,
  deleteReview,
  type AdminReview,
} from "@/lib/reviews.functions";

export const Route = createFileRoute("/_authenticated/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Admin · Reviews — NexNish" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminReviews,
});

type Filter = "pending" | "approved" | "rejected" | "all";

function AdminReviews() {
  const [filter, setFilter] = useState<Filter>("pending");
  const queryClient = useQueryClient();
  const listFn = useServerFn(listAllReviews);
  const moderateFn = useServerFn(moderateReview);
  const deleteFn = useServerFn(deleteReview);

  const { data: reviews = [], isLoading, error } = useQuery({
    queryKey: ["admin", "reviews"],
    queryFn: () => listFn(),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    queryClient.invalidateQueries({ queryKey: ["reviews"] });
  };

  const moderate = useMutation({
    mutationFn: (payload: { id: string; status?: "pending" | "approved" | "rejected"; featured?: boolean }) =>
      moderateFn({ data: payload }),
    onSuccess: invalidate,
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Review deleted");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const filtered = reviews.filter((r) => filter === "all" || r.status === filter);
  const counts = {
    pending: reviews.filter((r) => r.status === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
    all: reviews.length,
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
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Admin</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Reviews</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Approve, reject, feature or delete customer reviews.
          </p>
        </div>
        <Link
          to="/admin/blog"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-accent"
        >
          <FileText className="h-4 w-4" />
          Blog admin
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(["pending", "approved", "rejected", "all"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === f
                ? "bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {f} · {counts[f]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid min-h-[40vh] place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load reviews"}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No reviews here.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((r) => (
            <ReviewRow
              key={r.id}
              r={r}
              onApprove={() => moderate.mutate({ id: r.id, status: "approved" })}
              onReject={() => moderate.mutate({ id: r.id, status: "rejected" })}
              onToggleFeatured={() => moderate.mutate({ id: r.id, featured: !r.featured })}
              onDelete={() => {
                if (confirm("Delete this review permanently?")) remove.mutate(r.id);
              }}
              busy={moderate.isPending || remove.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewRow({
  r,
  onApprove,
  onReject,
  onToggleFeatured,
  onDelete,
  busy,
}: {
  r: AdminReview;
  onApprove: () => void;
  onReject: () => void;
  onToggleFeatured: () => void;
  onDelete: () => void;
  busy: boolean;
}) {
  const statusStyles: Record<AdminReview["status"], string> = {
    pending: "bg-amber-500/15 text-amber-500",
    approved: "bg-emerald-500/15 text-emerald-500",
    rejected: "bg-rose-500/15 text-rose-500",
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold">{r.name}</p>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${statusStyles[r.status]}`}
            >
              {r.status}
            </span>
            {r.featured && (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                Featured
              </span>
            )}
          </div>
          {r.role && <p className="text-xs text-muted-foreground">{r.role}</p>}
          {r.email && (
            <p className="text-xs text-muted-foreground">
              <a href={`mailto:${r.email}`} className="hover:text-foreground">
                {r.email}
              </a>
            </p>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <StarIcon
              key={i}
              className={`h-4 w-4 ${
                i < r.rating ? "fill-primary text-primary" : "text-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
        &ldquo;{r.quote}&rdquo;
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-[11px] text-muted-foreground">
          Submitted {new Date(r.created_at).toLocaleString()}
        </p>
        <div className="flex flex-wrap gap-2">
          {r.status !== "approved" && (
            <button
              onClick={onApprove}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" /> Approve
            </button>
          )}
          {r.status !== "rejected" && (
            <button
              onClick={onReject}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/25 disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" /> Reject
            </button>
          )}
          {r.status === "approved" && (
            <button
              onClick={onToggleFeatured}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-accent disabled:opacity-50"
            >
              <StarIcon className="h-3.5 w-3.5" />
              {r.featured ? "Unfeature" : "Feature"}
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
