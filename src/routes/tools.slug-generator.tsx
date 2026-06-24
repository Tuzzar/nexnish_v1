import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/slug-generator")({
  head: () => ({
    meta: [
      { title: "Slug Generator — NexNish" },
      { name: "description", content: "Convert any title into a clean URL slug. Bangla supported." },
    ],
  }),
  component: SlugGen,
});

function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function SlugGen() {
  const [text, setText] = useState("");
  const slug = useMemo(() => slugify(text), [text]);

  const copy = () => {
    if (!slug) return;
    navigator.clipboard.writeText(slug);
    toast.success("Slug copied!");
  };

  return (
    <ToolShell title="Slug Generator" description="Turn any title into a clean, URL-safe slug. Supports Bangla characters.">
      <div className="space-y-3">
        <Label htmlFor="slug-input">Title</Label>
        <Input
          id="slug-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. How to start a digital store"
        />
      </div>
      <div className="mt-6">
        <Label>Slug</Label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-background p-3">
          <code className="flex-1 truncate font-mono text-sm">{slug || "your-slug-here"}</code>
          <Button size="icon" variant="ghost" onClick={copy} aria-label="Copy">
            <Copy />
          </Button>
        </div>
      </div>
    </ToolShell>
  );
}
