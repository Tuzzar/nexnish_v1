import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Download, Loader2, Scissors, Trash2, Upload, ImageIcon } from "lucide-react";
import { celebrate } from "@/lib/celebrate";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/bg-remover")({
  head: () => ({
    meta: [
      { title: "Background Remover — NexNish" },
      {
        name: "description",
        content:
          "Remove image backgrounds instantly in your browser. Free, private, no signup — works on people, products and more.",
      },
      { property: "og:title", content: "Background Remover — NexNish" },
      {
        property: "og:description",
        content: "Remove backgrounds from any photo in your browser. Free and private.",
      },
    ],
  }),
  component: BgRemoverPage,
});

type Status = "loading" | "processing" | "done" | "error";

interface Item {
  id: string;
  name: string;
  originalUrl: string;
  originalSize: number;
  outputUrl?: string;
  outputSize?: number;
  status: Status;
  error?: string;
}

const ACCEPT = "image/png,image/jpeg,image/webp";

function BgRemoverPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [bgColor, setBgColor] = useState<string>("transparent");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const addMoreRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((it) => {
        URL.revokeObjectURL(it.originalUrl);
        if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processOne = useCallback(async (item: Item, file: File) => {
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file);
      const url = URL.createObjectURL(blob);
      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? { ...p, outputUrl: url, outputSize: blob.size, status: "done" as Status }
            : p,
        ),
      );
      celebrate("Background removed!", item.name);
    } catch (err) {
      console.error(err);
      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? { ...p, status: "error" as Status, error: (err as Error)?.message ?? "Failed" }
            : p,
        ),
      );
    }
  }, []);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      const newItems: Item[] = files.map((f) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: f.name,
        originalUrl: URL.createObjectURL(f),
        originalSize: f.size,
        status: "processing",
      }));
      setItems((prev) => [...prev, ...newItems]);
      if (!selectedId && newItems[0]) setSelectedId(newItems[0].id);
      newItems.forEach((it, i) => processOne(it, files[i]));
    },
    [processOne, selectedId],
  );

  const removeItem = (id: string) => {
    setItems((prev) => {
      const it = prev.find((p) => p.id === id);
      if (it) {
        URL.revokeObjectURL(it.originalUrl);
        if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
      }
      const next = prev.filter((p) => p.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id ?? null);
      return next;
    });
  };

  const clearAll = () => {
    items.forEach((it) => {
      URL.revokeObjectURL(it.originalUrl);
      if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
    });
    setItems([]);
    setSelectedId(null);
  };

  const downloadOne = async (item: Item) => {
    if (!item.outputUrl) return;
    const out = await composeOutput(item.outputUrl, bgColor);
    const url = URL.createObjectURL(out);
    const a = document.createElement("a");
    a.href = url;
    a.download = replaceExt(item.name, "png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    celebrate("Downloaded!", replaceExt(item.name, "png"));
  };

  const selected = items.find((i) => i.id === selectedId) ?? items[0];

  return (
    <div className="min-h-screen bg-gradient-soft bg-mesh">
      <div className="relative">
        <div className="absolute inset-0 bg-grid opacity-60 pointer-events-none" />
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
            Remove image
            <br />
            <span className="text-gradient bg-[length:200%_auto] animate-gradient-shift">
              backgrounds, instantly
            </span>
          </h1>
          <p className="mt-3 sm:mt-6 text-sm sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Drop a photo and get a clean cutout in seconds. Powered by an on-device AI model — no
            uploads, no watermarks.
          </p>
          <div className="mt-3 sm:mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-6 sm:gap-y-2 text-xs sm:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> No uploads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Transparent PNG
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" /> Free forever
            </span>
          </div>
          <div className="mt-4 sm:mt-6 flex justify-center">
            <div className="inline-flex items-start gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 sm:px-4 sm:py-2.5 text-left shadow-soft max-w-xl">
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-[11px] sm:text-xs text-foreground/90 leading-relaxed">
                <span className="font-bold text-primary">Heads up:</span> the first image takes
                ~30 seconds while the AI model loads. After that, every image is near-instant.
              </p>
            </div>
          </div>
        </div>


        {items.length === 0 && (
          <div className="mx-auto mt-6 sm:mt-14 max-w-3xl animate-fade-in-up [animation-delay:150ms] [animation-fill-mode:backwards]">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              className={cn(
                "group relative flex flex-col items-center justify-center gap-5 rounded-3xl border-2 border-dashed bg-card/60 backdrop-blur-sm p-12 sm:p-20 cursor-pointer overflow-hidden transition-all duration-500 ease-out hover:border-primary/60 hover:bg-card/80 hover:shadow-elegant hover:-translate-y-0.5",
                isDragging ? "border-primary bg-accent/50 shadow-glow scale-[1.02]" : "border-border/70",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={ACCEPT}
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-primary blur-xl opacity-40 group-hover:opacity-60 animate-glow-pulse rounded-2xl" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant transition-transform duration-500 group-hover:scale-110">
                  {isDragging ? <ImageIcon className="h-7 w-7" /> : <Upload className="h-7 w-7" />}
                </div>
              </div>
              <div className="relative text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  Drop a photo to remove its background
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  or click to browse · JPG, PNG, WebP
                </p>
              </div>
              <p className="relative max-w-md text-center text-[11px] text-muted-foreground/80">
                First run downloads the AI model (~30MB). After that it's instant and fully offline.
              </p>
            </div>
          </div>
        )}
      </section>

      {items.length > 0 && selected && (
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
            {/* Preview */}
            <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-6 shadow-card">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Original
                  </p>
                  <div className="aspect-square overflow-hidden rounded-xl bg-secondary/40">
                    <img
                      src={selected.originalUrl}
                      alt="original"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Background removed
                  </p>
                  <div
                    className="aspect-square overflow-hidden rounded-xl border border-border/70"
                    style={{
                      background:
                        bgColor === "transparent"
                          ? "repeating-conic-gradient(oklch(0.95 0.005 60) 0% 25%, oklch(0.88 0.005 60) 0% 50%) 50% / 20px 20px"
                          : bgColor,
                    }}
                  >
                    {selected.status === "processing" && (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm font-medium">Removing background…</p>
                        <p className="text-[11px]">First run may take ~30s to load model</p>
                      </div>
                    )}
                    {selected.status === "error" && (
                      <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-destructive">
                        {selected.error ?? "Failed to process image"}
                      </div>
                    )}
                    {selected.status === "done" && selected.outputUrl && (
                      <img
                        src={selected.outputUrl}
                        alt="cutout"
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Background
                  </span>
                  {[
                    { v: "transparent", label: "None" },
                    { v: "#ffffff", label: "White" },
                    { v: "#000000", label: "Black" },
                  ].map((b) => (
                    <button
                      key={b.v}
                      type="button"
                      onClick={() => setBgColor(b.v)}
                      className={cn(
                        "rounded-md border px-3 py-1.5 text-xs font-semibold transition-all",
                        bgColor === b.v
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/40",
                      )}
                    >
                      {b.label}
                    </button>
                  ))}
                  <label className="relative inline-flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-border">
                    <input
                      type="color"
                      value={bgColor.startsWith("#") ? bgColor : "#ffffff"}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span
                      className="h-5 w-5 rounded"
                      style={{
                        background:
                          bgColor.startsWith("#") && !["#ffffff", "#000000"].includes(bgColor)
                            ? bgColor
                            : "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)",
                      }}
                    />
                  </label>
                </div>

                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addMoreRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-secondary hover:border-primary/40 hover:text-primary active:scale-95"
                  >
                    <Upload className="h-4 w-4" /> Add more
                  </button>
                  <input
                    ref={addMoreRef}
                    type="file"
                    multiple
                    accept={ACCEPT}
                    className="hidden"
                    onChange={(e) => {
                      handleFiles(e.target.files);
                      if (addMoreRef.current) addMoreRef.current.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={clearAll}
                    className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-secondary hover:border-border active:scale-95"
                  >
                    Clear all
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadOne(selected)}
                    disabled={selected.status !== "done"}
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-elegant transition-all duration-300 hover:shadow-glow hover:scale-[1.03] active:scale-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" /> Download PNG
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnails */}
            {items.length > 1 && (
              <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                <div className="flex gap-3 overflow-x-auto scrollbar-thin">
                  {items.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setSelectedId(it.id)}
                      className={cn(
                        "group relative flex shrink-0 flex-col gap-1 rounded-xl border p-2 transition-all",
                        selected.id === it.id
                          ? "border-primary bg-primary/5 shadow-soft"
                          : "border-border bg-background hover:border-primary/40",
                      )}
                    >
                      <div className="relative h-20 w-20 overflow-hidden rounded-md bg-secondary/40">
                        <img
                          src={it.outputUrl ?? it.originalUrl}
                          alt={it.name}
                          className="h-full w-full object-cover"
                        />
                        {it.status === "processing" && (
                          <div className="absolute inset-0 grid place-items-center bg-background/60 backdrop-blur-sm">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <p className="max-w-[80px] truncate text-[10px] text-muted-foreground">
                        {it.name}
                      </p>
                      <p className="text-[10px] font-semibold text-muted-foreground">
                        {formatBytes(it.originalSize)}
                      </p>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(it.id);
                        }}
                        className="absolute -right-1.5 -top-1.5 grid h-5 w-5 cursor-pointer place-items-center rounded-full border border-border bg-background text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:border-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-28">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Scissors,
              title: "AI cutouts",
              body: "Crisp edges on people, products, animals — anything.",
            },
            {
              icon: Check,
              title: "Private by default",
              body: "Photos never leave your device. Zero uploads.",
            },
            {
              icon: Download,
              title: "Transparent PNG",
              body: "Or pick any background color before download.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-soft">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function replaceExt(name: string, ext: string) {
  return name.replace(/\.[^/.]+$/, "") + "." + ext;
}

async function composeOutput(cutoutUrl: string, bgColor: string): Promise<Blob> {
  const img = await loadImage(cutoutUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  if (bgColor && bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png");
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
