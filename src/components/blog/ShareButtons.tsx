import { useState } from "react";
import { Check, Copy, Facebook, Linkedin, MessageCircle, Share2, Twitter } from "lucide-react";

type Props = { url: string; title: string };

export function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);
  const t = encodeURIComponent(title);
  const u = encodeURIComponent(url);

  const items = [
    { label: "WhatsApp", href: `https://api.whatsapp.com/send?text=${t}%20${u}`, Icon: MessageCircle, color: "hover:text-[#25D366]" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: Facebook, color: "hover:text-[#1877F2]" },
    { label: "X (Twitter)", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, Icon: Twitter, color: "hover:text-foreground" },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: Linkedin, color: "hover:text-[#0A66C2]" },
  ];

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* noop */
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
        <Share2 className="h-3.5 w-3.5" /> Share
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {items.map(({ label, href, Icon, color }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${label}`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 ${color}`}
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
        <button
          type="button"
          onClick={onCopy}
          aria-label="Copy link"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
