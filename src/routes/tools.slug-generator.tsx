import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Copy, CopyCheck } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/slug-generator")({
  head: () => ({
    meta: [
      { title: "Slug Generator — SEO-Friendly URLs, Bulk & Bangla | NexNish" },
      {
        name: "description",
        content:
          "Convert titles into clean, SEO-friendly URL slugs. Bulk mode, stop-word removal, custom separator, max length and Bangla transliteration. Free.",
      },
    ],
  }),
  component: SlugGen,
});

type Options = {
  separator: "-" | "_";
  removeStopWords: boolean;
  transliterate: boolean;
  maxLength: number;
};

const STOP_WORDS = new Set(
  "a an the and or but of to in on at by for with from is are was were be".split(" "),
);

// Simple Bangla → Latin transliteration for readable URLs.
const BN_VOWELS: Record<string, string> = {
  অ: "o",
  আ: "a",
  ই: "i",
  ঈ: "i",
  উ: "u",
  ঊ: "u",
  ঋ: "ri",
  এ: "e",
  ঐ: "oi",
  ও: "o",
  ঔ: "ou",
};
const BN_KARS: Record<string, string> = {
  "া": "a",
  "ি": "i",
  "ী": "i",
  "ু": "u",
  "ূ": "u",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou",
};
const BN_CONSONANTS: Record<string, string> = {
  ক: "k",
  খ: "kh",
  গ: "g",
  ঘ: "gh",
  ঙ: "ng",
  চ: "ch",
  ছ: "chh",
  জ: "j",
  ঝ: "jh",
  ঞ: "n",
  ট: "t",
  ঠ: "th",
  ড: "d",
  ঢ: "dh",
  ণ: "n",
  ত: "t",
  থ: "th",
  দ: "d",
  ধ: "dh",
  ন: "n",
  প: "p",
  ফ: "f",
  ব: "b",
  ভ: "bh",
  ম: "m",
  য: "j",
  র: "r",
  ল: "l",
  শ: "sh",
  ষ: "sh",
  স: "s",
  হ: "h",
  "\u09DC": "r",
  "\u09DD": "rh",
  "\u09DF": "y",
  ৎ: "t",
};
const BN_OTHER: Record<string, string> = { "ং": "ng", "ঃ": "h", "ঁ": "", "্": "" };
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

function transliterateBangla(input: string) {
  // য়, ড়, ঢ় are often typed as base letter + nukta (়) and NFC won't compose them.
  const chars = [
    ...input
      .replace(/\u09AF\u09BC/g, "\u09DF")
      .replace(/\u09A1\u09BC/g, "\u09DC")
      .replace(/\u09A2\u09BC/g, "\u09DD"),
  ];
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const next = chars[i + 1];
    if (BN_CONSONANTS[c] !== undefined) {
      out += BN_CONSONANTS[c];
      // Inherent "o" when a consonant is directly followed by another consonant.
      if (next && BN_CONSONANTS[next] !== undefined) out += "o";
    } else if (c === "্" && next === "য") {
      // Ya-phala (্য) reads as "y".
      out += "y";
      i++;
    } else if (BN_KARS[c] !== undefined) out += BN_KARS[c];
    else if (BN_VOWELS[c] !== undefined) out += BN_VOWELS[c];
    else if (BN_OTHER[c] !== undefined) out += BN_OTHER[c];
    else if (BN_DIGITS.includes(c)) out += String(BN_DIGITS.indexOf(c));
    else out += c;
  }
  return out;
}

function slugify(input: string, o: Options) {
  let s = o.transliterate ? transliterateBangla(input) : input;
  s = s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9ঀ-৿\s_-]/g, " ");
  let words = s.split(/[\s_-]+/).filter(Boolean);
  if (o.removeStopWords) {
    const filtered = words.filter((w) => !STOP_WORDS.has(w));
    if (filtered.length) words = filtered;
  }
  let slug = "";
  for (const w of words) {
    const candidate = slug ? `${slug}${o.separator}${w}` : w;
    if (o.maxLength && candidate.length > o.maxLength) break;
    slug = candidate;
  }
  // A single word longer than the limit still gets trimmed.
  if (!slug && words[0]) slug = words[0].slice(0, o.maxLength || undefined);
  return slug;
}

function SlugGen() {
  const [bulk, setBulk] = useState(false);
  const [text, setText] = useState("");
  const [opts, setOpts] = useState<Options>({
    separator: "-",
    removeStopWords: false,
    transliterate: false,
    maxLength: 80,
  });

  const slugs = useMemo(() => {
    const lines = bulk ? text.split("\n") : [text];
    return lines
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => ({ title: l, slug: slugify(l, opts) }));
  }, [text, bulk, opts]);

  const copy = (value: string, msg = "Slug copied!") => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    toast.success(msg);
  };

  const set = <K extends keyof Options>(k: K, v: Options[K]) => setOpts((o) => ({ ...o, [k]: v }));

  return (
    <ToolShell
      title="Slug Generator"
      description="Turn titles into clean, SEO-friendly URL slugs — one at a time or in bulk. Supports Bangla."
    >
      <div className="flex gap-2" role="tablist" aria-label="Mode">
        {[
          { id: false, label: "Single" },
          { id: true, label: "Bulk (one per line)" },
        ].map((m) => (
          <button
            key={m.label}
            type="button"
            role="tab"
            aria-selected={bulk === m.id}
            onClick={() => setBulk(m.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              bulk === m.id
                ? "border-primary bg-[image:var(--gradient-sunset)] text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="slug-input">{bulk ? "Titles" : "Title"}</Label>
        {bulk ? (
          <Textarea
            id="slug-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              "How to start a digital store\nঅনলাইনে আয়ের উপায়\n10 Best SEO Tips for 2026"
            }
            className="min-h-36"
          />
        ) : (
          <Input
            id="slug-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. How to start a digital store"
          />
        )}
      </div>

      {/* Options */}
      <div className="mt-5 grid gap-4 rounded-xl border border-border bg-background/50 p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="slug-sep">Separator</Label>
          <select
            id="slug-sep"
            value={opts.separator}
            onChange={(e) => set("separator", e.target.value as Options["separator"])}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="-">Hyphen ( - ) — recommended</option>
            <option value="_">Underscore ( _ )</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug-max">Max length: {opts.maxLength || "none"}</Label>
          <input
            id="slug-max"
            type="range"
            min={0}
            max={120}
            step={10}
            value={opts.maxLength}
            onChange={(e) => set("maxLength", Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={opts.removeStopWords}
            onChange={(e) => set("removeStopWords", e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Remove stop words (a, the, of…)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={opts.transliterate}
            onChange={(e) => set("transliterate", e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Transliterate Bangla → English letters
        </label>
      </div>

      {/* Output */}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <Label>{bulk ? `Slugs (${slugs.length})` : "Slug"}</Label>
          {bulk && slugs.length > 1 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copy(slugs.map((s) => s.slug).join("\n"), "All slugs copied!")}
            >
              <CopyCheck /> Copy all
            </Button>
          )}
        </div>
        <div className="mt-2 space-y-2">
          {(slugs.length ? slugs : [{ title: "", slug: "" }]).map((s, i) => (
            <div
              key={`${s.title}-${i}`}
              className="flex items-center gap-2 rounded-xl border border-border bg-background p-3"
            >
              <code className="flex-1 truncate font-mono text-sm">
                {s.slug || "your-slug-here"}
              </code>
              {s.slug && (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {s.slug.length} chars
                </span>
              )}
              <Button
                size="icon"
                variant="ghost"
                onClick={() => copy(s.slug)}
                aria-label="Copy slug"
              >
                <Copy />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
