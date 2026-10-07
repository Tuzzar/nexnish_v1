import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Copy, Lock, RefreshCw, Unlock } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/color-palette")({
  head: () => ({
    meta: [
      { title: "Color Palette Generator — Harmonies, Contrast & Export | NexNish" },
      {
        name: "description",
        content:
          "Generate colour palettes with harmony modes, lock colours, check WCAG contrast and export to CSS, Tailwind or JSON. Free online tool.",
      },
    ],
  }),
  component: PaletteGen,
});

type Harmony = "random" | "analogous" | "complementary" | "triadic" | "monochrome";
type Swatch = { hex: string; locked: boolean };
type ExportFormat = "css" | "tailwind" | "json";

const HARMONIES: { id: Harmony; label: string }[] = [
  { id: "random", label: "Random" },
  { id: "analogous", label: "Analogous" },
  { id: "complementary", label: "Complementary" },
  { id: "triadic", label: "Triadic" },
  { id: "monochrome", label: "Monochrome" },
];

const COUNT = 5;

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

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Build a full palette for a harmony; locked swatches are kept by the caller. */
function harmonyColors(harmony: Harmony): string[] {
  const base = Math.floor(Math.random() * 360);
  switch (harmony) {
    case "analogous":
      return [-40, -20, 0, 20, 40].map((d, i) =>
        hslToHex((base + d + 360) % 360, rand(55, 80), 35 + i * 8),
      );
    case "complementary":
      return [0, 0, 0, 180, 180].map((d, i) =>
        hslToHex((base + d) % 360, rand(55, 80), [30, 50, 70, 45, 65][i]),
      );
    case "triadic":
      return [0, 120, 240, 0, 120].map((d, i) =>
        hslToHex((base + d) % 360, rand(55, 80), [45, 50, 55, 75, 30][i]),
      );
    case "monochrome": {
      const s = rand(50, 80);
      return [20, 35, 50, 65, 82].map((l) => hslToHex(base, s, l));
    }
    default:
      return Array.from({ length: COUNT }, () =>
        hslToHex(Math.floor(Math.random() * 360), rand(45, 85), rand(30, 75)),
      );
  }
}

/** WCAG relative luminance + contrast ratio. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
const rating = (ratio: number) =>
  ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail";

function exportPalette(colors: string[], format: ExportFormat) {
  if (format === "css")
    return `:root {\n${colors.map((c, i) => `  --color-${(i + 1) * 100}: ${c};`).join("\n")}\n}`;
  if (format === "tailwind")
    return `colors: {\n  brand: {\n${colors.map((c, i) => `    ${(i + 1) * 100}: "${c}",`).join("\n")}\n  },\n}`;
  return JSON.stringify(colors, null, 2);
}

function PaletteGen() {
  const [harmony, setHarmony] = useState<Harmony>("random");
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [format, setFormat] = useState<ExportFormat>("css");

  const generate = useCallback(
    (mode: Harmony = harmony) => {
      const next = harmonyColors(mode);
      setSwatches((prev) =>
        next.map((hex, i) => (prev[i]?.locked ? prev[i] : { hex, locked: false })),
      );
    },
    [harmony],
  );

  // Generate on mount (client-only, avoids hydration mismatch from Math.random).
  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Spacebar = new palette (unless typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.code === "Space" && !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [generate]);

  const copy = (text: string, label = text) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label}`);
  };

  const toggleLock = (i: number) =>
    setSwatches((prev) => prev.map((s, j) => (j === i ? { ...s, locked: !s.locked } : s)));

  const colors = swatches.map((s) => s.hex);
  const code = exportPalette(colors, format);

  return (
    <ToolShell
      title="Color Palette Generator"
      description="Generate harmonious palettes, lock the colours you love, check text contrast and export straight to your code."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {HARMONIES.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                setHarmony(h.id);
                generate(h.id);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                harmony === h.id
                  ? "border-primary bg-[image:var(--gradient-sunset)] text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>
        <Button onClick={() => generate()}>
          <RefreshCw /> Generate
          <kbd className="ml-1 hidden rounded border border-current/30 px-1.5 text-[10px] opacity-70 sm:inline">
            Space
          </kbd>
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-2 overflow-hidden rounded-2xl sm:grid-cols-5">
        {swatches.map((s, i) => {
          const white = contrast(s.hex, "#ffffff");
          const black = contrast(s.hex, "#000000");
          const textColor = white >= black ? "#ffffff" : "#000000";
          const best = Math.max(white, black);
          return (
            <div
              key={i}
              className="relative flex min-h-28 flex-col justify-between p-3 sm:aspect-[3/4]"
              style={{ backgroundColor: s.hex, color: textColor }}
            >
              <button
                type="button"
                onClick={() => toggleLock(i)}
                aria-label={s.locked ? "Unlock colour" : "Lock colour"}
                className="self-end rounded-full p-1.5 transition-colors hover:bg-black/15"
              >
                {s.locked ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Unlock className="h-4 w-4 opacity-60" />
                )}
              </button>
              <div>
                <button
                  type="button"
                  onClick={() => copy(s.hex)}
                  className="flex items-center gap-1.5 font-mono text-sm font-semibold uppercase"
                >
                  {s.hex} <Copy className="h-3 w-3 opacity-70" />
                </button>
                <p className="mt-1 text-[11px] opacity-80">
                  {textColor === "#ffffff" ? "White" : "Black"} text · {best.toFixed(1)}:1 ·{" "}
                  {rating(best)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Click a hex code to copy · Lock colours to keep them when you regenerate · Contrast follows
        WCAG 2.1.
      </p>

      {/* Export */}
      <div className="mt-8 rounded-xl border border-border bg-background/50">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
          <div className="flex gap-1">
            {(["css", "tailwind", "json"] as ExportFormat[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`rounded-md px-3 py-1 text-xs font-semibold uppercase ${
                  format === f
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copy(code, `${format.toUpperCase()} code`)}
          >
            <Copy /> Copy
          </Button>
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">{code}</pre>
      </div>
    </ToolShell>
  );
}
