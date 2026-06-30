import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;
    setLoading(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: value });
    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        toast.success("You're already subscribed!");
        setDone(true);
        setEmail("");
        return;
      }
      toast.error("Could not subscribe. Try again.");
      return;
    }
    toast.success("Subscribed! Welcome to NexNish.");
    setDone(true);
    setEmail("");
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm items-center gap-2">
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          disabled={loading}
          className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary/50"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[image:var(--gradient-sunset)] px-4 text-xs font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        {done ? "Subscribed" : "Join"}
      </button>
    </form>
  );
}
