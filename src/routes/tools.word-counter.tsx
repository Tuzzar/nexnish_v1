import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/word-counter")({
  head: () => ({
    meta: [
      { title: "Word Counter — Characters, Reading Time & Keyword Density | NexNish" },
      {
        name: "description",
        content:
          "Free word and character counter with reading time, speaking time, keyword density and limits for meta descriptions, titles and X posts. Supports Bangla.",
      },
    ],
  }),
  component: WordCounter,
});

const READ_WPM = 200;
const SPEAK_WPM = 130;

const LIMITS = [
  { label: "SEO title", max: 60 },
  { label: "Meta description", max: 160 },
  { label: "X (Twitter) post", max: 280 },
  { label: "LinkedIn post", max: 3000 },
];

// Common English filler words ignored in keyword density.
const STOP_WORDS = new Set(
  "a an and are as at be but by for from has have he her his i in is it its of on or our she that the their them they this to was we were will with you your not can do if so than then there these those into about".split(
    " ",
  ),
);

function formatDuration(words: number, wpm: number) {
  if (!words) return "0 sec";
  const totalSec = Math.ceil((words / wpm) * 60);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m ? `${m} min${s ? ` ${s} sec` : ""}` : `${s} sec`;
}

function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordList = trimmed ? trimmed.split(/\s+/) : [];
    const words = wordList.length;
    // Sentence enders include the Bangla dari (।).
    const sentences = trimmed ? (trimmed.match(/[^.!?।]+[.!?।]+/g) || [trimmed]).length : 0;
    const paragraphs = trimmed ? text.split(/\n\s*\n|\n/).filter((p) => p.trim()).length : 0;

    const counts = new Map<string, number>();
    for (const raw of wordList) {
      const w = raw.toLowerCase().replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
      if (w.length < 3 || STOP_WORDS.has(w)) continue;
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
    const keywords = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({ word, count, pct: (count / words) * 100 }));

    return {
      words,
      chars: text.length,
      charsNoSpaces: text.replace(/\s/g, "").length,
      sentences,
      paragraphs,
      unique: new Set(wordList.map((w) => w.toLowerCase())).size,
      reading: formatDuration(words, READ_WPM),
      speaking: formatDuration(words, SPEAK_WPM),
      keywords,
    };
  }, [text]);

  return (
    <ToolShell
      title="Word & Character Counter"
      description="Paste any text to see word and character counts, reading time, keyword density and platform limits — instantly."
    >
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or paste your text here… (English & বাংলা supported)"
        className="min-h-56"
        aria-label="Text to count"
      />
      <div className="mt-3 flex justify-end gap-2">
        <Button
          size="sm"
          variant="ghost"
          disabled={!text}
          onClick={() => {
            navigator.clipboard.writeText(text);
            toast.success("Text copied");
          }}
        >
          <Copy /> Copy
        </Button>
        <Button size="sm" variant="ghost" disabled={!text} onClick={() => setText("")}>
          <Trash2 /> Clear
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Words" value={stats.words} />
        <Stat label="Characters" value={stats.chars} />
        <Stat label="No spaces" value={stats.charsNoSpaces} />
        <Stat label="Sentences" value={stats.sentences} />
        <Stat label="Paragraphs" value={stats.paragraphs} />
        <Stat label="Unique words" value={stats.unique} />
        <Stat label="Reading time" value={stats.reading} />
        <Stat label="Speaking time" value={stats.speaking} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-background p-4">
          <h2 className="text-sm font-semibold">Character limits</h2>
          <div className="mt-4 space-y-4">
            {LIMITS.map((l) => {
              const pct = Math.min(100, (stats.chars / l.max) * 100);
              const over = stats.chars > l.max;
              return (
                <div key={l.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{l.label}</span>
                    <span
                      className={over ? "font-semibold text-destructive" : "text-muted-foreground"}
                    >
                      {stats.chars} / {l.max}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${over ? "bg-destructive" : "bg-primary"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-4">
          <h2 className="text-sm font-semibold">Keyword density</h2>
          {stats.keywords.length === 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Top keywords appear here as you type (common filler words are ignored).
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {stats.keywords.map((k) => (
                <li key={k.word} className="flex items-center justify-between py-1.5 text-sm">
                  <span className="truncate font-medium">{k.word}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {k.count}× · {k.pct.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-bold sm:text-2xl">{value}</p>
    </div>
  );
}
