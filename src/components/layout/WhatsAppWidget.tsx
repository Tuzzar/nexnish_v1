import { useEffect, useState } from "react";
import { X, Send } from "lucide-react";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.33.244-.73.244-1.088 0-.057 0-.13-.014-.187-.1-.33-1.673-.972-1.974-1.087Zm-2.92 7.593c-1.86 0-3.667-.55-5.214-1.566L7.41 24.554l1.388-4.115a9.345 9.345 0 0 1-1.79-5.516c0-5.144 4.243-9.302 9.487-9.302 5.244 0 9.488 4.158 9.488 9.302 0 5.143-4.244 9.302-9.488 9.302Zm0-20.62C10.144 4.178 5.36 8.943 5.36 14.923c0 1.92.487 3.766 1.42 5.444L5.4 24.587a.66.66 0 0 0 .816.83L10.575 24a11.434 11.434 0 0 0 5.615 1.474h.014c6.046 0 10.974-4.766 10.974-10.745 0-2.892-1.16-5.6-3.222-7.654A10.99 10.99 0 0 0 16.19 4.178Z" />
    </svg>
  );
}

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
