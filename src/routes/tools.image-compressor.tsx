import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type imageCompressionType from "browser-image-compression";
import { Download, Lock, Plus, Sparkles, Zap, Check } from "lucide-react";
import { Dropzone } from "@/components/compressor/Dropzone";
import { ThumbnailStrip } from "@/components/compressor/ThumbnailStrip";
import { SelectedPreview } from "@/components/compressor/SelectedPreview";
import type { CompressedItem } from "@/components/compressor/types";
import { formatBytes, reductionPercent } from "@/lib/format";
import { celebrate } from "@/lib/celebrate";

export const Route = createFileRoute("/tools/image-compressor")({
  head: () => ({
    meta: [
      { title: "Image Compressor — NexNish" },
      {
        name: "description",
        content:
          "Compress JPG, PNG and WebP images by up to 80% — fast, private, browser-based. No uploads.",
      },
      { property: "og:title", content: "Image Compressor — NexNish" },
      {
        property: "og:description",
        content: "Reduce image file sizes in your browser. Bulk download as ZIP. Free forever.",
      },
    ],
  }),
  component: ImageCompressorPage,
});

const qualityToOptions = (quality: number) => ({
  maxSizeMB: Math.max(0.02, Math.pow(quality / 100, 2) * 5),
  initialQuality: Math.min(0.95, Math.max(0.1, quality / 100)),
  useWebWorker: true,
  maxWidthOrHeight: 4000,
  alwaysKeepResolution: false,
});

function ImageCompressorPage() {
  const [items, setItems] = useState<CompressedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const recompressTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const workspaceRef = useRef<HTMLElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement | null>(null);
  const justUploadedRef = useRef(false);

  const compressOne = useCallback(async (item: CompressedItem, q: number) => {
    try {
      const { default: imageCompression } = (await import("browser-image-compression")) as { default: typeof imageCompressionType };
      const blob = await imageCompression(item.originalFile, qualityToOptions(q));
      const url = URL.createObjectURL(blob);
      setItems((prev) =>
        prev.map((p) => {
          if (p.id !== item.id) return p;
          if (p.compressedUrl) URL.revokeObjectURL(p.compressedUrl);
          return {
            ...p,
            compressedBlob: blob,
            compressedUrl: url,
            compressedSize: blob.size,
            status: "done",
          };
        }),
      );
    } catch {
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: "error" } : p)));
    }
  }, []);

  const handleFiles = useCallback(
    (files: File[]) => {
      const newItems: CompressedItem[] = files.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name: file.name,
        originalFile: file,
        originalUrl: URL.createObjectURL(file),
        originalSize: file.size,
        status: "compressing",
        quality: 70,
      }));
      setItems((prev) => [...prev, ...newItems]);
      setSelectedId((prev) => prev ?? newItems[0]?.id ?? null);
      newItems.forEach((it) => compressOne(it, it.quality));
      justUploadedRef.current = true;
    },
    [compressOne],
  );

  useEffect(() => {
    if (justUploadedRef.current && items.length > 0 && workspaceRef.current) {
      justUploadedRef.current = false;
      requestAnimationFrame(() => {
        workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [items.length]);

  const handleQualityChange = useCallback(
    (id: string, q: number) => {
      setItems((prev) => prev.map((p) => (p.id === id ? { ...p, quality: q } : p)));
      if (recompressTimers.current[id]) clearTimeout(recompressTimers.current[id]);
      recompressTimers.current[id] = setTimeout(() => {
        setItems((prev) => {
          const target = prev.find((p) => p.id === id);
          if (!target) return prev;
          compressOne({ ...target, quality: q }, q);
          return prev.map((p) => (p.id === id ? { ...p, status: "compressing" } : p));
        });
      }, 300);
    },
    [compressOne],
  );

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.originalUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      const next = prev.filter((p) => p.id !== id);
      setSelectedId((sel) => {
        if (sel !== id) return sel;
        if (next.length === 0) return null;
        const idx = prev.findIndex((p) => p.id === id);
        return next[Math.min(idx, next.length - 1)].id;
      });
      return next;
    });
  };

  const handleRename = (id: string, name: string) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const handleDownload = (item: CompressedItem) => {
    if (!item.compressedBlob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(item.compressedBlob);
    a.download = item.name || item.originalFile.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    const saved = reductionPercent(item.originalSize, item.compressedSize ?? item.originalSize);
    celebrate("Downloaded!", `${saved}% smaller`);
  };

  const handleDownloadAll = async () => {
    const ready = items.filter((i) => i.compressedBlob);
    if (ready.length === 0) return;
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    ready.forEach((i) => zip.file(i.name || i.originalFile.name, i.compressedBlob!));
    const content = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(content);
    a.download = "compressed-images.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    celebrate(`Compressed ${ready.length} image${ready.length > 1 ? "s" : ""}!`);
  };

  const totals = useMemo(() => {
    const original = items.reduce((s, i) => s + i.originalSize, 0);
    const compressed = items.reduce((s, i) => s + (i.compressedSize ?? i.originalSize), 0);
    return { original, compressed, saved: reductionPercent(original, compressed) };
  }, [items]);

  const reset = () => {
    items.forEach((i) => {
      URL.revokeObjectURL(i.originalUrl);
      if (i.compressedUrl) URL.revokeObjectURL(i.compressedUrl);
    });
    setItems([]);
    setSelectedId(null);
  };

  const selectedItem = useMemo(() => items.find((i) => i.id === selectedId) ?? null, [items, selectedId]);

  return (
    <div className="relative bg-gradient-soft overflow-hidden">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[600px] bg-mesh opacity-60" />
        <div className="absolute inset-x-0 top-0 h-[800px] bg-grid" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[800px] rounded-full bg-gradient-primary opacity-10 blur-3xl animate-glow-pulse" />
      </div>

      {/* Hero */}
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
            Compress images
            <br />
            <span className="text-gradient bg-[length:200%_auto] animate-gradient-shift">without losing quality</span>
          </h1>
          <p className="mt-3 sm:mt-6 text-sm sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Reduce JPG, PNG, and WebP file sizes by up to 80%. Lightning fast, no uploads, no signup.
          </p>
          <div className="mt-3 sm:mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-6 sm:gap-y-2 text-xs sm:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> No upload limits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Bulk download
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Free forever
            </span>
          </div>
        </div>

        {items.length === 0 && (
          <div className="mx-auto mt-6 sm:mt-14 max-w-3xl animate-fade-in-up [animation-delay:150ms] [animation-fill-mode:backwards]">
            <Dropzone onFiles={handleFiles} />
          </div>
        )}
      </section>

      {/* Workspace */}
      {items.length > 0 && (
        <section ref={workspaceRef} className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 scroll-mt-20">
          <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
            <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-card">
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Original" value={formatBytes(totals.original)} />
                <Stat label="Compressed" value={formatBytes(totals.compressed)} />
                <Stat label="Saved" value={`${totals.saved}%`} highlight />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {items.length} {items.length === 1 ? "image" : "images"}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={addMoreInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []).filter((f) =>
                      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(f.type),
                    );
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

            <ThumbnailStrip
              items={items}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onRemove={handleRemove}
              onDownload={handleDownload}
            />

            {selectedItem && (
              <SelectedPreview
                key={selectedItem.id}
                item={selectedItem}
                onRemove={handleRemove}
                onDownload={handleDownload}
                onRename={handleRename}
                onQualityChange={handleQualityChange}
              />
            )}
          </div>
        </section>
      )}

      {/* Features */}
      {items.length === 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 sm:pb-32">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-12 animate-fade-in-up">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Built for speed and privacy
              </h2>
              <p className="mt-3 text-muted-foreground">Everything you need, nothing you don't.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Feature
                icon={<Zap className="h-5 w-5" />}
                title="Instant"
                desc="Compress dozens of images in seconds, right in your browser. Zero wait time."
                delay={0}
              />
              <Feature
                icon={<Lock className="h-5 w-5" />}
                title="Private"
                desc="Your files never leave your device. No servers, no tracking, no accounts."
                delay={100}
              />
              <Feature
                icon={<Sparkles className="h-5 w-5" />}
                title="Premium"
                desc="Smart algorithms preserve visual quality while drastically reducing file size."
                delay={200}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-xl px-3 py-3.5 text-center transition-all duration-300 ${
        highlight
          ? "bg-gradient-to-br from-success/15 to-success/5 ring-1 ring-success/30"
          : "bg-secondary/50"
      }`}
    >
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-base font-bold tabular-nums ${highlight ? "text-success" : "text-foreground"}`}>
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
