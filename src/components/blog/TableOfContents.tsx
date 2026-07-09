import { useEffect, useMemo, useState } from "react";
import { List } from "lucide-react";

export type Heading = { id: string; text: string; level: 1 | 2 | 3 };

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Extract H1 headings (main numbered article points) from markdown source.
 *  Falls back to H2 if the article uses no H1. */
export function extractHeadings(md: string): Heading[] {
  const lines = md.split(/\r?\n/);
  const h1: Heading[] = [];
  const h2: Heading[] = [];
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,2})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const level = m[1].length as 1 | 2;
    const text = m[2].replace(/[*_`]/g, "").trim();
    const id = slugifyHeading(text);
    if (!id) continue;
    (level === 1 ? h1 : h2).push({ id, text, level });
  }
  const out = h1.length > 0 ? h1 : h2;
  // de-dupe ids
  const seen = new Map<string, number>();
  return out.map((h) => {
    const n = seen.get(h.id) ?? 0;
    seen.set(h.id, n + 1);
    return n === 0 ? h : { ...h, id: `${h.id}-${n}` };
  });
}
  // de-dupe ids
  const seen = new Map<string, number>();
  return out.map((h) => {
    const n = seen.get(h.id) ?? 0;
    seen.set(h.id, n + 1);
    return n === 0 ? h : { ...h, id: `${h.id}-${n}` };
  });
}

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string>("");
  const ids = useMemo(() => headings.map((h) => h.id), [headings]);

  useEffect(() => {
    if (ids.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);

  if (headings.length < 3) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-2xl border border-border bg-card p-5"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
        <List className="h-3.5 w-3.5" /> On this page
      </div>
      <ul className="space-y-1.5 text-sm">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${h.id}`}
              className={`block truncate rounded-md py-1 transition-colors ${
                active === h.id
                  ? "text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
