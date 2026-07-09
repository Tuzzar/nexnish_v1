import { User } from "lucide-react";

export function AuthorBio({ name }: { name: string }) {
  const initial = name?.trim().charAt(0).toUpperCase() || "N";
  return (
    <div className="mt-12 flex items-start gap-4 rounded-2xl border border-border bg-card p-6">
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[image:var(--gradient-sunset)] font-display text-xl font-bold text-primary-foreground"
        aria-hidden="true"
      >
        {initial}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
          <User className="h-3.5 w-3.5" /> Written by
        </div>
        <h3 className="mt-1 font-display text-lg font-semibold">{name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Part of the NexNish team — sharing hands-on notes on tech, business, marketing and AI to
          help builders ship faster and grow smarter.
        </p>
      </div>
    </div>
  );
}
