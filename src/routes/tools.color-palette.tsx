import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RefreshCw, Copy } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/color-palette")({
  head: () => ({
    meta: [
      { title: "Color Palette Generator — NexNish" },
      { name: "description", content: "Generate beautiful 5-color palettes with one click." },
    ],
  }),
  component: PaletteGen,
});

function hslToHex(h: number, s: number, l: number) {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generate(): string[] {
  const base = Math.floor(Math.random() * 360);
  return [0, 30, 60, 180, 210].map((d, i) => hslToHex((base + d) % 360, 65 + (i % 2) * 10, 50 + ((i * 7) % 20) - 10));
}

function PaletteGen() {
  const [colors, setColors] = useState<string[]>([]);

  useEffect(() => {
    setColors(generate());
  }, []);

  const copy = (c: string) => {
    navigator.clipboard.writeText(c);
    toast.success(`Copied ${c}`);
  };

  return (
    <ToolShell title="Color Palette Generator" description="Click any swatch to copy its hex value.">
      <div className="flex justify-end">
        <Button onClick={() => setColors(generate())}>
          <RefreshCw /> New palette
        </Button>
      </div>
      <div className="mt-6 grid grid-cols-5 gap-2 overflow-hidden rounded-2xl">
        {colors.map((c, i) => (
          <button
            key={`${c}-${i}`}
            onClick={() => copy(c)}
            className="group relative aspect-[3/4] cursor-pointer transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: c }}
          >
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/40 px-2 py-1.5 text-xs font-mono text-white backdrop-blur">
              {c}
              <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
          </button>
        ))}
      </div>
    </ToolShell>
  );
}
