import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Check, Download, Lock, Plus, Sparkles, Trash2, Zap } from "lucide-react";
import { ConverterDropzone } from "@/components/converter/ConverterDropzone";
import { celebrate } from "@/lib/celebrate";
import { FormatPicker } from "@/components/converter/FormatPicker";
import {
  ACCEPT_ATTR,
  convertImage,
  FORMAT_EXT,
  FORMAT_LABEL,
  isAcceptedImage,
  replaceExtension,
  type TargetFormat,
} from "@/components/converter/converter";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/tools/image-converter")({
  head: () => ({
    meta: [
      { title: "Image Format Converter — NexNish" },
      {
        name: "description",
        content:
          "Convert images between JPG, PNG, WebP and SVG in your browser. Bulk convert, no upload, free forever.",
      },
      { property: "og:title", content: "Image Format Converter — NexNish" },
      {
        property: "og:description",
        content: "Convert JPG, PNG, WebP and SVG right in your browser. Private and fast.",
      },
    ],
  }),
  component: ImageConverterPage,
});

type Status = "converting" | "done" | "error";

interface Item {
  id: string;
  name: string; // output name
  originalFile: File;
  originalUrl: string;
  originalSize: number;
  outputBlob?: Blob;
  outputUrl?: string;
  outputSize?: number;
  status: Status;
}

function ImageConverterPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<TargetFormat>("webp");
  const [quality, setQuality] = useState(92);
  const [background, setBackground] = useState("#ffffff");
  const workspaceRef = useRef<HTMLElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement | null>(null);
  const justUploadedRef = useRef(false);

  const convertOne = useCallback(
    async (item: Item, fmt: TargetFormat, q: number, bg: string) => {
      try {
        const blob = await convertImage(item.originalFile, {
          format: fmt,
          quality: q / 100,
          background: bg,
        });
        const url = URL.createObjectURL(blob);
        setItems((prev) =>
          prev.map((p) => {
            if (p.id !== item.id) return p;
            if (p.outputUrl) URL.revokeObjectURL(p.outputUrl);
            return {
              ...p,
              outputBlob: blob,
              outputUrl: url,
              outputSize: blob.size,
              name: replaceExtension(p.originalFile.name, FORMAT_EXT[fmt]),
              status: "done",
            };
          }),
        );
      } catch {
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: "error" } : p)));
      }
    },
    [],
  );

  const handleFiles = useCallback(
    (files: File[]) => {
      const accepted = files.filter(isAcceptedImage);
      const newItems: Item[] = accepted.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name: replaceExtension(file.name, FORMAT_EXT[format]),
        originalFile: file,
        originalUrl: URL.createObjectURL(file),
        originalSize: file.size,
        status: "converting",
      }));
      setItems((prev) => [...prev, ...newItems]);
      newItems.forEach((it) => convertOne(it, format, quality, background));
      justUploadedRef.current = true;
    },
    [format, quality, background, convertOne],
  );

  useEffect(() => {
    if (justUploadedRef.current && items.length > 0 && workspaceRef.current) {
      justUploadedRef.current = false;
      requestAnimationFrame(() => {
        workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [items.length]);

  // Re-run conversion whenever format/quality/background changes
  const settingsKey = `${format}|${quality}|${background}`;
  useEffect(() => {
    if (items.length === 0) return;
    setItems((prev) => prev.map((p) => ({ ...p, status: "converting" })));
    items.forEach((it) => convertOne(it, format, quality, background));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.originalUrl);
        if (target.outputUrl) URL.revokeObjectURL(target.outputUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleDownload = (item: Item) => {
    if (!item.outputBlob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(item.outputBlob);
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    celebrate("Downloaded!", item.name);
  };

  const handleDownloadAll = async () => {
    const ready = items.filter((i) => i.outputBlob);
    if (ready.length === 0) return;
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    ready.forEach((i) => zip.file(i.name, i.outputBlob!));
    const content = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(content);
    a.download = `converted-${FORMAT_EXT[format]}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    celebrate(`Converted ${ready.length} image${ready.length > 1 ? "s" : ""}!`, `Saved as ${FORMAT_EXT[format].toUpperCase()}`);
  };

  const totals = useMemo(() => {
    const original = items.reduce((s, i) => s + i.originalSize, 0);
    const converted = items.reduce((s, i) => s + (i.outputSize ?? 0), 0);
    return { original, converted };
  }, [items]);

  const reset = () => {
    items.forEach((i) => {
      URL.revokeObjectURL(i.originalUrl);
      if (i.outputUrl) URL.revokeObjectURL(i.outputUrl);
    });
    setItems([]);
  };

  const showQuality = format === "jpeg" || format === "webp";
  const showBackground = format === "jpeg";
  const isSourceTransparentSafe = (i: Item) =>
    i.originalFile.type === "image/png" ||
    i.originalFile.type === "image/webp" ||
    i.originalFile.type === "image/svg+xml" ||
    /\.svg$/i.test(i.originalFile.name);
  const showBgHint = showBackground && items.some(isSourceTransparentSafe);

  return (
    <div className="relative bg-gradient-soft overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[600px] bg-mesh opacity-60" />
        <div className="absolute inset-x-0 top-0 h-[800px] bg-grid" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[800px] rounded-full bg-gradient-primary opacity-10 blur-3xl animate-glow-pulse" />
      </div>

      <section className="mx-auto max-w-6xl px-4 pt-6 pb-4 sm:px-6 sm:pt-20 sm:pb-16">
        <div className="mx-auto max-w-3xl text-center animate-fade-in-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 backdrop-blur px-3 py-1 text-[11px] sm:px-3.5 sm:py-1.5 sm:text-xs font-semibold text-muted-foreground shadow-soft">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            100% private · Runs in your browser
          </span>
          <h1 className="mt-3 sm:mt-6 font-display text-3xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1] sm:leading-[1.05]">
            Convert image formats
            <br />
            <span className="text-gradient bg-[length:200%_auto] animate-gradient-shift">
              JPG · PNG · WebP · SVG
            </span>
          </h1>
          <p className="mt-3 sm:mt-6 text-sm sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Drop an image, pick a target format, and download. Bulk convert any number of files in
            seconds.
          </p>
          <div className="mt-3 sm:mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-6 sm:gap-y-2 text-xs sm:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> No upload limits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Bulk ZIP download
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Free forever
            </span>
          </div>
        </div>

        {items.length === 0 && (
          <div className="mx-auto mt-6 sm:mt-14 max-w-3xl animate-fade-in-up [animation-delay:150ms] [animation-fill-mode:backwards]">
            <ConverterDropzone onFiles={handleFiles} />
          </div>
        )}
      </section>

      {items.length > 0 && (
        <section ref={workspaceRef} className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 scroll-mt-20">
          <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
            {/* Settings */}
            <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-card space-y-5">
              <div>
                <Label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Convert to
                </Label>
                <FormatPicker value={format} onChange={setFormat} />
              </div>

              {showQuality && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Quality
                    </Label>
                    <span className="font-mono text-sm text-primary">{quality}%</span>
                  </div>
                  <Slider
                    value={[quality]}
                    onValueChange={([v]) => setQuality(v)}
                    min={10}
                    max={100}
                    step={1}
                  />
                </div>
              )}

              {showBackground && (
                <div>
                  <Label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Background (JPG has no transparency)
                  </Label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      className="h-10 w-14 cursor-pointer rounded-lg border border-input bg-background p-1"
                    />
                    <code className="rounded-md bg-secondary/60 px-2 py-1 text-xs font-mono text-foreground">
                      {background}
                    </code>
                    {showBgHint && (
                      <span className="text-xs text-muted-foreground">
                        Used for transparent areas
                      </span>
                    )}
                  </div>
                </div>
              )}

              {format === "svg" && (
                <p className="rounded-lg border border-border/70 bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
                  Heads up: raster images are wrapped as embedded data inside an SVG file — they
                  don't become true vectors.
                </p>
              )}

              {items.some((i) => i.outputSize) && (
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="Original total" value={formatBytes(totals.original)} />
                  <Stat
                    label={`${FORMAT_LABEL[format]} total`}
                    value={formatBytes(totals.converted)}
                    highlight
                  />
                </div>
              )}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {items.length} {items.length === 1 ? "image" : "images"}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={addMoreInputRef}
                  type="file"
                  multiple
                  accept={ACCEPT_ATTR}
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []).filter(isAcceptedImage);
                    if (files.length) handleFiles(files);
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={() => addMoreInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-secondary hover:border-primary/40 hover:text-primary active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  Add more
                </button>
                <button
                  onClick={reset}
                  className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-secondary hover:border-border active:scale-95"
                >
                  Clear All
                </button>
                <button
                  onClick={handleDownloadAll}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-elegant transition-all duration-300 hover:shadow-glow hover:scale-[1.03] active:scale-100"
                >
                  <Download className="h-4 w-4" />
                  Download All (ZIP)
                </button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemove}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {items.length === 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 sm:pb-32">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-12 animate-fade-in-up">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Works the way you expect
              </h2>
              <p className="mt-3 text-muted-foreground">No accounts, no waiting, no surprises.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Feature
                icon={<Zap className="h-5 w-5" />}
                title="Instant"
                desc="Convert dozens of images in seconds — all client-side."
                delay={0}
              />
              <Feature
                icon={<Lock className="h-5 w-5" />}
                title="Private"
                desc="Your files never leave your device. Nothing is uploaded."
                delay={100}
              />
              <Feature
                icon={<Sparkles className="h-5 w-5" />}
                title="Flexible"
                desc="JPG, PNG, WebP and SVG with quality and background controls."
                delay={200}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ItemCard({
  item,
  onRemove,
  onDownload,
}: {
  item: Item;
  onRemove: (id: string) => void;
  onDownload: (item: Item) => void;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card transition-all duration-300 hover:shadow-elegant hover:-translate-y-0.5 hover:border-primary/30">
      <div className="relative aspect-video bg-secondary/40">
        <img
          src={item.outputUrl ?? item.originalUrl}
          alt={item.name}
          className="h-full w-full object-contain"
          draggable={false}
        />
        {item.status === "converting" && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
            <span className="text-xs font-bold text-foreground">Converting…</span>
          </div>
        )}
        {item.status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-destructive/15">
            <span className="text-xs font-bold text-destructive">Failed</span>
          </div>
        )}
        <button
          type="button"
          aria-label="Remove"
          onClick={() => onRemove(item.id)}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-background/90 text-muted-foreground shadow-soft transition-all duration-200 hover:bg-destructive hover:text-destructive-foreground active:scale-90"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="p-4">
        <p className="truncate text-sm font-semibold text-foreground" title={item.name}>
          {item.name}
        </p>
        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>{formatBytes(item.originalSize)}</span>
          <span aria-hidden>→</span>
          <span
            className={cn(
              "font-bold",
              item.outputSize && item.outputSize < item.originalSize
                ? "text-success"
                : "text-foreground",
            )}
          >
            {item.outputSize ? formatBytes(item.outputSize) : "—"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onDownload(item)}
          disabled={item.status !== "done"}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-primary px-3 py-2 text-xs font-bold text-primary-foreground shadow-soft transition-all duration-200 hover:shadow-glow hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl px-3 py-3.5 text-center transition-all duration-300",
        highlight
          ? "bg-gradient-to-br from-success/15 to-success/5 ring-1 ring-success/30"
          : "bg-secondary/50",
      )}
    >
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 text-base font-bold tabular-nums",
          highlight ? "text-success" : "text-foreground",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
  delay = 0,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay?: number;
}) {
  return (
    <div
      className="group relative rounded-2xl border border-border/70 bg-card p-6 shadow-card transition-all duration-500 hover:shadow-elegant hover:-translate-y-1 hover:border-primary/30 animate-fade-in-up [animation-fill-mode:backwards]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-primary opacity-0 group-hover:opacity-[0.05] transition-opacity duration-500" />
      <div className="relative">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/40 text-primary ring-1 ring-primary/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
          {icon}
        </div>
        <h3 className="mt-4 text-base font-bold text-foreground tracking-tight">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
