import { useEffect, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

const WA_NUMBER = "8801700000000"; // TODO: replace with real NexNish WhatsApp number
const QUICK = [
  "Hi! I'm interested in your services.",
  "I want to buy a digital product.",
  "Can you help with my website?",
  "I have a custom project idea.",
];

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const send = (text: string) => {
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
    setMsg("");
  };

  if (!mounted) return null;

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-40 w-[300px] animate-fade-in rounded-2xl border border-border bg-card shadow-elevated sm:right-5 sm:w-[320px]">
          <div className="flex items-center justify-between rounded-t-2xl bg-[#25D366] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-white/20">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">NexNish Support</p>
                <p className="text-[10px] opacity-90">Typically replies in minutes</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1 hover:bg-white/20">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2 p-4">
            <p className="text-xs text-muted-foreground">Quick messages:</p>
            <div className="flex flex-col gap-1.5">
              {QUICK.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (msg.trim()) send(msg.trim());
              }}
              className="mt-3 flex gap-1.5"
            >
              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary/50"
              />
              <button
                type="submit"
                aria-label="Send"
                className="grid h-9 w-9 place-items-center rounded-lg bg-[#25D366] text-white transition-opacity hover:opacity-90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Chat on WhatsApp"
        className="group fixed bottom-5 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-elevated transition-transform hover:scale-110 sm:right-5"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
        {open ? <X className="relative h-6 w-6" /> : <MessageCircle className="relative h-6 w-6" />}
      </button>
    </>
  );
}
