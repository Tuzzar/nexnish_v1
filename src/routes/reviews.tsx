import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Star, Quote, Loader2, Send, ArrowLeft, MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";
import { SITE_URL } from "@/lib/seo/jsonld";
import {
  listApprovedReviews,
  submitReview,
  type PublicReview,
} from "@/lib/reviews.functions";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — What people say about NexNish" },
      {
        name: "description",
        content:
          "Read verified reviews from NexNish customers, or share your own experience with our services, digital products and tools.",
      },
      { property: "og:title", content: "Reviews — NexNish" },
      {
        property: "og:description",
        content: "Real reviews from real people who use NexNish.",
      },
      { property: "og:url", content: `${SITE_URL}/reviews` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/reviews` }],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["reviews", "approved"],
      queryFn: () => listApprovedReviews(),
    }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", "approved"],
    queryFn: () => listApprovedReviews(),
  });
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Reviews
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            What people say about NexNish
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Honest feedback from our clients, customers and tool users. Add yours below —
            reviews appear after moderation.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-[image:var(--gradient-sunset)] px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevated hover:-translate-y-0.5 transition-transform"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {showForm ? "Close form" : "Write a review"}
        </button>
      </div>

      {showForm && <ReviewForm onClose={() => setShowForm(false)} />}

      {reviews.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No reviews yet. Be the first to share your experience!
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewCard({ r }: { r: PublicReview }) {
  return (
    <figure className="relative rounded-2xl border border-border bg-card p-6">
      <Quote className="absolute right-5 top-5 h-5 w-5 text-primary/30" />
      <div className="mb-3 flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < r.rating ? "fill-primary text-primary" : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
      <blockquote className="text-sm leading-relaxed text-foreground/90">
        &ldquo;{r.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-5 border-t border-border pt-4">
        <p className="text-sm font-semibold">{r.name}</p>
        {r.role && <p className="text-xs text-muted-foreground">{r.role}</p>}
      </figcaption>
    </figure>
  );
}

function ReviewForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const submit = useServerFn(submitReview);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const mutation = useMutation({
    mutationFn: (payload: {
      name: string;
      role: string | null;
      email: string | null;
      rating: number;
      quote: string;
      website: string;
    }) => submit({ data: payload }),
    onSuccess: () => {
      toast.success("Thanks! Your review is pending approval.");
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setName("");
      setRole("");
      setEmail("");
      setQuote("");
      setRating(5);
      onClose();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to submit"),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate({
          name: name.trim(),
          role: role.trim() || null,
          email: email.trim() || null,
          rating,
          quote: quote.trim(),
          website,
        });
      }}
      className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-elevated"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Your name *
          </label>
          <input
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Role / company (optional)
          </label>
          <input
            maxLength={120}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Founder, Studio X"
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Email (private, optional)
          </label>
          <input
            type="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Only used if we need to follow up"
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Rating
          </label>
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const v = i + 1;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setRating(v)}
                  className="p-1"
                  aria-label={`${v} star${v > 1 ? "s" : ""}`}
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      v <= rating
                        ? "fill-primary text-primary"
                        : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Your review * (20–600 characters)
          </label>
          <textarea
            required
            minLength={20}
            maxLength={600}
            rows={5}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="input resize-none"
          />
          <p className="mt-1 text-[10px] text-muted-foreground">{quote.length}/600</p>
        </div>
      </div>

      {/* honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevated disabled:opacity-70"
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit review
        </button>
      </div>
    </form>
  );
}
