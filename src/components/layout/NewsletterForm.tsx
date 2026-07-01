import { useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const emailSchema = z
  .string()
  .trim()
  .min(3, "Enter a valid email")
  .max(200, "Email too long")
  .email("Enter a valid email");

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (website) return; // bot filled the honeypot

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }
    const value = parsed.data.toLowerCase();

    setLoading(true);
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: value });
    setLoading(false);

    if (error) {
      if (error.code === "23505") {
        toast.success("You're already subscribed — thanks!");
        setDone(true);
        setEmail("");
        return;
      }
      toast.error("Could not subscribe. Please try again.");
      return;
    }
    toast.success("Subscribed! Welcome to NexNish.");
    setDone(true);
    setEmail("");
  };

  if (done) {
    return (
      <div className="flex w-full max-w-sm items-center gap-2 rounded-md border border-primary/40 bg-primary/5 px-3 py-2.5 text-sm">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
        <span className="text-foreground/90">
          You're on the list — keep an eye on your inbox.
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm items-center gap-2">
      {/* Honeypot — hidden from real users, filled by bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          disabled={loading}
          maxLength={200}
          className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary/50"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[image:var(--gradient-sunset)] px-4 text-xs font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        Join
      </button>
    </form>
  );
}
