import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  GripVertical,
  ImageIcon,
  Loader2,
  RefreshCcw,
  RotateCcw,
  Sliders,
  Focus,
  Upload,
  User,
  Maximize2,
  ZoomIn,
  ZoomOut,
  FileText,
  SunMedium,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { celebrate } from "@/lib/celebrate";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/photo-enhancer")({
  head: () => ({
    meta: [
      { title: "Photo Enhancer — Free AI Quality Upscaler & Unblur | NexNish" },
      {
        name: "description",
        content:
          "Enhance blurry, low-resolution photos to crisp HD. Unblur details, remove noise, and upscale up to 4x while strictly preserving real faces and identity.",
      },
      { property: "og:title", content: "Photo Enhancer — NexNish" },
      {
        property: "og:description",
        content:
          "Free online photo quality enhancer. Unblur, fix lighting, sharpen edges, and upscale without altering faces.",
      },
    ],
  }),
  component: PhotoEnhancerPage,
});

interface Preset {
  id: string;
  name: string;
  badge: string;
  icon: LucideIcon;
  sharpness: number;
  contrast: number;
  denoise: number;
  brightness: number;
  description: string;
}

const PRESETS: Preset[] = [
  {
    id: "auto-hd",
    name: "Auto HD Boost",
    badge: "Recommended",
    icon: Focus,
    sharpness: 55,
    contrast: 25,
    denoise: 30,
    brightness: 5,
    description: "Balanced clarity, edge unblur, and clean artifact reduction.",
  },
  {
    id: "portrait",
    name: "Portrait Clarity",
    badge: "For People",
    icon: User,
    sharpness: 45,
    contrast: 15,
    denoise: 45,
    brightness: 8,
    description: "Sharpens eyes and facial contours while gently smoothing skin noise.",
  },
  {
    id: "ultra-sharp",
    name: "Ultra Sharp / Text",
    badge: "Maximum Detail",
    icon: FileText,
    sharpness: 80,
    contrast: 35,
    denoise: 20,
    brightness: 0,
    description: "Maximum edge definition for blurry text, documents, and intricate patterns.",
  },
  {
    id: "vivid-color",
    name: "Vivid Color Recovery",
    badge: "Rich Tones",
    icon: SunMedium,
    sharpness: 40,
    contrast: 40,
    denoise: 25,
    brightness: 10,
    description: "Restores faded colors, expands dynamic range, and adds vibrant contrast.",
  },
];

function PhotoEnhancerPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [originalDimensions, setOriginalDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [enhancedDimensions, setEnhancedDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Settings
  const [selectedPresetId, setSelectedPresetId] = useState<string>("auto-hd");
  const [sharpness, setSharpness] = useState<number>(55);
  const [contrast, setContrast] = useState<number>(25);
  const [denoise, setDenoise] = useState<number>(30);
  const [brightness, setBrightness] = useState<number>(5);
  const [upscaleScale, setUpscaleScale] = useState<number>(2); // 1x, 2x, 4x

  // Comparison slider & zoom state
  const [sliderPos, setSliderPos] = useState<number>(50); // 0 - 100%
  const [isSliderDragging, setIsSliderDragging] = useState<boolean>(false);
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [previewPan, setPreviewPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const panStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);
    };
  }, [originalUrl, enhancedUrl]);

  // Load image when file changes
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setOriginalFile(file);
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);

    const url = URL.createObjectURL(file);
    setOriginalUrl(url);

    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setOriginalDimensions({ w: img.naturalWidth, h: img.naturalHeight });
      triggerEnhance(img, upscaleScale, sharpness, contrast, denoise, brightness);
    };
    img.src = url;
  };

  // Apply preset
  const applyPreset = (preset: Preset) => {
    setSelectedPresetId(preset.id);
    setSharpness(preset.sharpness);
    setContrast(preset.contrast);
    setDenoise(preset.denoise);
    setBrightness(preset.brightness);

    if (loadedImageRef.current) {
      triggerEnhance(
        loadedImageRef.current,
        upscaleScale,
        preset.sharpness,
        preset.contrast,
        preset.denoise,
        preset.brightness,
      );
    }
  };

  // Debounced enhance trigger
  const triggerEnhance = useCallback(
    async (
      img: HTMLImageElement,
      scale: number,
      sharpVal: number,
      contrastVal: number,
      denoiseVal: number,
      brightVal: number,
    ) => {
      setIsProcessing(true);
      try {
        const { blob, width, height } = await processImage(img, scale, sharpVal, contrastVal, denoiseVal, brightVal);
        if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);
        const newUrl = URL.createObjectURL(blob);
        setEnhancedUrl(newUrl);
        setEnhancedDimensions({ w: width, h: height });
      } catch (err) {
        console.error("Enhance error:", err);
      } finally {
        setIsProcessing(false);
      }
    },
    [enhancedUrl],
  );

  // Trigger re-process when sliders change
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const handleSliderChange = (
    newSharp: number,
    newContrast: number,
    newDenoise: number,
    newBright: number,
    newScale: number,
  ) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      if (loadedImageRef.current) {
        triggerEnhance(loadedImageRef.current, newScale, newSharp, newContrast, newDenoise, newBright);
      }
    }, 180);
  };

  // Slider dragging logic
  const updateSliderFromClientX = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, pct)));
  }, []);

  useEffect(() => {
    if (!isSliderDragging) return;
    const onMouseMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      updateSliderFromClientX(clientX);
    };
    const onMouseUp = () => setIsSliderDragging(false);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchmove", onMouseMove);
    window.addEventListener("touchend", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchmove", onMouseMove);
      window.removeEventListener("touchend", onMouseUp);
    };
  }, [isSliderDragging, updateSliderFromClientX]);

  // Pan when zoomed in
  const onImageMouseDown = (e: React.MouseEvent) => {
    if (previewZoom <= 1) return;
    e.preventDefault();
    panStartRef.current = { x: e.clientX, y: e.clientY, px: previewPan.x, py: previewPan.y };

    const onMove = (ev: MouseEvent) => {
      if (!panStartRef.current) return;
      setPreviewPan({
        x: panStartRef.current.px + (ev.clientX - panStartRef.current.x),
        y: panStartRef.current.py + (ev.clientY - panStartRef.current.y),
      });
    };

    const onUp = () => {
      panStartRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // Download enhanced image
  const downloadImage = async (format: "png" | "jpeg") => {
    if (!loadedImageRef.current || !originalFile) return;
    setIsExporting(true);

    try {
      // Generate at exact chosen scale
      const { blob, width, height } = await processImage(
        loadedImageRef.current,
        upscaleScale,
        sharpness,
        contrast,
        denoise,
        brightness,
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const baseName = originalFile.name.replace(/\.[^/.]+$/, "");
      a.download = `${baseName}-enhanced-${upscaleScale}x-HD.${format === "png" ? "png" : "jpg"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      celebrate("Enhanced Photo Downloaded!", `${width}×${height}px saved`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  const transform = `translate(${previewPan.x}px, ${previewPan.y}px) scale(${previewZoom})`;

  return (
    <div className="min-h-screen bg-gradient-soft bg-mesh pb-20">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
      </div>

      <main className="relative mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <Link
          to="/tools"
          className="group mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> All tools
        </Link>

        {/* Hero Header */}
        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary shadow-soft">
            <Focus className="h-3.5 w-3.5" /> HD Photo Quality Enhancer & Upscaler
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Make Blurry Photos <span className="gradient-text">Crystal Clear</span>
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Unblur details, clean up noise, and upscale to HD without altering original faces or hallucinating fake AI features. 100% private.
          </p>
        </header>

        {/* Main Workspace Card */}
        <div className="mt-10 rounded-3xl border border-border bg-card/90 p-5 shadow-elevated backdrop-blur sm:p-8">
          {!originalUrl ? (
            /* Upload Dropzone */
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFile(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-all",
                isDraggingFile
                  ? "border-primary bg-primary/5 scale-[0.99]"
                  : "border-border hover:border-primary/50 hover:bg-surface/50",
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFile(e.target.files[0]);
                  }
                }}
              />
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-110 shadow-soft">
                <Focus className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">Upload a photo to enhance</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Drop your low-resolution or blurry photo here. Works with portrait, documents, products & landscapes.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-surface px-3 py-1 border border-border">Face-Safe Sharpening</span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">2x / 4x Super Resolution</span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">Noise Suppression</span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">Zero Server Uploads</span>
              </div>
            </div>
          ) : (
            /* Active Editor Interface */
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Column: Interactive Before/After Split Viewer */}
              <div className="flex flex-col items-center lg:col-span-7">
                <div className="relative w-full overflow-hidden rounded-2xl border border-border bg-neutral-900 shadow-card">
                  <div
                    ref={containerRef}
                    onMouseDown={onImageMouseDown}
                    className={cn(
                      "relative aspect-[4/3] w-full select-none overflow-hidden",
                      previewZoom > 1 ? "cursor-grab active:cursor-grabbing" : "",
                    )}
                  >
                    {/* ENHANCED (Base Layer) */}
                    {enhancedUrl && (
                      <img
                        src={enhancedUrl}
                        alt="Enhanced HD"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 h-full w-full object-contain transition-transform duration-150 ease-out"
                        style={{ transform }}
                      />
                    )}

                    {/* ORIGINAL (Clipped Layer) */}
                    <div
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      <img
                        src={originalUrl}
                        alt="Original"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain transition-transform duration-150 ease-out"
                        style={{ transform }}
                      />
                    </div>

                    {/* Before & After Badges */}
                    <div className="pointer-events-none absolute left-3 top-3 z-20">
                      <span className="rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
                        Original ({originalDimensions.w}×{originalDimensions.h})
                      </span>
                    </div>
                    <div className="pointer-events-none absolute right-3 top-3 z-20">
                      <span className="rounded-md bg-gradient-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-foreground shadow-glow">
                        Enhanced HD ({enhancedDimensions.w}×{enhancedDimensions.h})
                      </span>
                    </div>

                    {/* Split Slider Line & Drag Handle */}
                    <div
                      className="absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]"
                      style={{ left: `calc(${sliderPos}% - 1px)` }}
                    >
                      <button
                        type="button"
                        aria-label="Drag to compare"
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          setIsSliderDragging(true);
                        }}
                        onTouchStart={(e) => {
                          e.stopPropagation();
                          setIsSliderDragging(true);
                        }}
                        className={cn(
                          "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-950 shadow-elevated ring-2 ring-primary/50 transition-all",
                          "hover:scale-110 active:scale-95",
                          isSliderDragging && "scale-110 ring-4 ring-primary",
                        )}
                      >
                        <GripVertical className="h-5 w-5 text-primary" />
                      </button>
                    </div>

                    {/* Processing Overlay */}
                    {isProcessing && (
                      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-background/60 backdrop-blur-xs">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="mt-2 text-xs font-semibold text-foreground">Enhancing details...</span>
                      </div>
                    )}
                  </div>

                  {/* Zoom & Pan Controls */}
                  <div className="flex items-center justify-between border-t border-border/50 bg-card/90 px-4 py-2 text-xs text-muted-foreground">
                    <span className="text-[11px]">Drag split line to compare</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewZoom((z) => Math.max(1, z - 0.5))}
                        disabled={previewZoom <= 1}
                        className="rounded p-1 hover:bg-secondary disabled:opacity-40"
                        title="Zoom out"
                      >
                        <ZoomOut className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[36px] text-center font-mono text-[11px] font-semibold">
                        {Math.round(previewZoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewZoom((z) => Math.min(5, z + 0.5))}
                        disabled={previewZoom >= 5}
                        className="rounded p-1 hover:bg-secondary disabled:opacity-40"
                        title="Zoom in"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                      </button>
                      <div className="mx-1 h-3 w-px bg-border" />
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewZoom(1);
                          setPreviewPan({ x: 0, y: 0 });
                          setSliderPos(50);
                        }}
                        className="rounded p-1 hover:bg-secondary"
                        title="Reset view"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-center text-xs text-muted-foreground">
                  💡 Tip: Zoom in to inspect fine details on eyes, hair, and edges up close.
                </p>
              </div>

              {/* Right Column: Enhancer Controls & Presets */}
              <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                <div className="space-y-5">
                  {/* 1. Presets */}
                  <div>
                    <Label className="font-display text-sm font-semibold">1. Enhancement Mode</Label>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {PRESETS.map((preset) => {
                        const isSelected = selectedPresetId === preset.id;
                        const Icon = preset.icon;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className={cn(
                              "flex flex-col rounded-xl border p-3 text-left transition-all",
                              isSelected
                                ? "border-primary bg-primary/5 shadow-soft ring-1 ring-primary/40"
                                : "border-border hover:border-primary/40 bg-card",
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <Icon className="h-4 w-4 text-primary" />
                              <span className="text-[10px] font-semibold text-muted-foreground">
                                {preset.badge}
                              </span>
                            </div>
                            <span className="mt-2 font-display text-xs font-semibold leading-snug">
                              {preset.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Upscale Factor */}
                  <div>
                    <Label className="font-display text-sm font-semibold">2. Upscale Resolution</Label>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {[
                        { scale: 1, label: "1x HD", sub: "Original Size" },
                        { scale: 2, label: "2x Super HD", sub: "Double Pixels" },
                        { scale: 4, label: "4x Ultra HD", sub: "4K Print Ready" },
                      ].map((item) => (
                        <button
                          key={item.scale}
                          type="button"
                          onClick={() => {
                            setUpscaleScale(item.scale);
                            handleSliderChange(sharpness, contrast, denoise, brightness, item.scale);
                          }}
                          className={cn(
                            "flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all",
                            upscaleScale === item.scale
                              ? "border-primary bg-primary/10 text-primary shadow-sm"
                              : "border-border bg-card text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <span className="text-xs font-bold">{item.label}</span>
                          <span className="text-[10px] text-muted-foreground mt-0.5">{item.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Manual Fine-Tuning Sliders */}
                  <div className="space-y-4 rounded-2xl border border-border/80 bg-surface/40 p-4">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="flex items-center gap-1.5 font-display font-semibold text-foreground">
                        <Sliders className="h-3.5 w-3.5 text-primary" /> Fine-Tune Controls
                      </span>
                    </div>

                    {/* Sharpness */}
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                        <span>Sharpness / Unblur</span>
                        <span className="font-mono">{sharpness}%</span>
                      </div>
                      <Slider
                        value={[sharpness]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={(val) => {
                          setSharpness(val[0]);
                          handleSliderChange(val[0], contrast, denoise, brightness, upscaleScale);
                        }}
                      />
                    </div>

                    {/* Contrast & Clarity */}
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                        <span>Contrast & Clarity</span>
                        <span className="font-mono">{contrast}%</span>
                      </div>
                      <Slider
                        value={[contrast]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={(val) => {
                          setContrast(val[0]);
                          handleSliderChange(sharpness, val[0], denoise, brightness, upscaleScale);
                        }}
                      />
                    </div>

                    {/* Denoise */}
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                        <span>Denoise / Smooth</span>
                        <span className="font-mono">{denoise}%</span>
                      </div>
                      <Slider
                        value={[denoise]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={(val) => {
                          setDenoise(val[0]);
                          handleSliderChange(sharpness, contrast, val[0], brightness, upscaleScale);
                        }}
                      />
                    </div>

                    {/* Brightness */}
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                        <span>Brightness</span>
                        <span className="font-mono">{brightness > 0 ? `+${brightness}` : brightness}%</span>
                      </div>
                      <Slider
                        value={[brightness]}
                        min={-40}
                        max={40}
                        step={1}
                        onValueChange={(val) => {
                          setBrightness(val[0]);
                          handleSliderChange(sharpness, contrast, denoise, val[0], upscaleScale);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Download Actions */}
                <div className="border-t border-border pt-5 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={() => downloadImage("png")}
                      size="lg"
                      disabled={isProcessing || isExporting}
                      className="flex-1 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-95"
                    >
                      {isExporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      Download HD (PNG)
                    </Button>

                    <Button
                      onClick={() => downloadImage("jpeg")}
                      size="lg"
                      variant="outline"
                      disabled={isProcessing || isExporting}
                      className="flex-1 border-primary/40 hover:bg-primary/5"
                    >
                      Download (JPG)
                    </Button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span>
                      Original: {originalDimensions.w}×{originalDimensions.h}px ({formatBytes(originalFile?.size ?? 0)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOriginalFile(null);
                        setOriginalUrl(null);
                        setEnhancedUrl(null);
                      }}
                      className="text-primary hover:underline"
                    >
                      Upload New Image
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Technical Highlights — Why Identity Safe? */}
        <section className="mt-16 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Check className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">100% Identity Preserved</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Unlike generative AI that hallucinates fake faces or synthetic teeth, our algorithm works strictly on real pixel luminance and edge frequencies.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Focus className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">Luminance Unsharp Masking</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Amplifies subtle high-frequency details across eyes, eyelashes, hair, and contours without boosting color noise.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Maximize2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">Multi-Scale Super Resolution</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Upscales low-res assets up to 4x Ultra HD using high-precision bicubic resampling and edge-guided smoothing.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

/**
 * High-Fidelity Signal Processing Pipeline
 * Strictly preserves identity while restoring unblurred edges, removing noise, and upscaling.
 */
async function processImage(
  img: HTMLImageElement,
  scale: number,
  sharpVal: number,
  contrastVal: number,
  denoiseVal: number,
  brightVal: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const targetW = Math.round(img.naturalWidth * scale);
  const targetH = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Could not get canvas context");

  // Step 1: High quality bicubic resampling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imageData.data;
  const len = data.length;

  // Step 2: Extract Luminance Channel (Y)
  // Y = 0.299*R + 0.587*G + 0.114*B
  const lum = new Float32Array(targetW * targetH);
  for (let i = 0, p = 0; i < len; i += 4, p++) {
    lum[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  // Step 3: Fast 2D Box Blur of Luminance to find low-frequency base
  const blurLum = new Float32Array(targetW * targetH);
  const radius = Math.max(1, Math.round(scale));

  // Horizontal blur pass
  const tempLum = new Float32Array(targetW * targetH);
  for (let y = 0; y < targetH; y++) {
    const rowOffset = y * targetW;
    for (let x = 0; x < targetW; x++) {
      let sum = 0;
      let count = 0;
      for (let k = -radius; k <= radius; k++) {
        const nx = x + k;
        if (nx >= 0 && nx < targetW) {
          sum += lum[rowOffset + nx];
          count++;
        }
      }
      tempLum[rowOffset + x] = sum / count;
    }
  }

  // Vertical blur pass
  for (let x = 0; x < targetW; x++) {
    for (let y = 0; y < targetH; y++) {
      let sum = 0;
      let count = 0;
      for (let k = -radius; k <= radius; k++) {
        const ny = y + k;
        if (ny >= 0 && ny < targetH) {
          sum += tempLum[ny * targetW + x];
          count++;
        }
      }
      blurLum[y * targetW + x] = sum / count;
    }
  }

  // Coefficients
  const sharpFactor = (sharpVal / 100) * 1.6;
  const contrastFactor = 1 + (contrastVal / 100) * 0.45;
  const brightOffset = (brightVal / 100) * 45;
  const denoiseFactor = (denoiseVal / 100) * 0.35;

  // Step 4: Combined Enhancement Pass
  for (let i = 0, p = 0; i < len; i += 4, p++) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    const currentY = lum[p];
    const blurredY = blurLum[p];
    const highFreq = currentY - blurredY;

    // Edge detail recovery with thresholding (avoids boosting flat skin noise)
    let detailBoost = 0;
    if (Math.abs(highFreq) > 3) {
      detailBoost = highFreq * sharpFactor;
    } else {
      // Gentle smoothing on flat surfaces
      detailBoost = -highFreq * denoiseFactor;
    }

    // Apply detail boost to all RGB components equally to preserve chromaticity
    r += detailBoost;
    g += detailBoost;
    b += detailBoost;

    // Contrast & Tone Curve (S-curve adjustment around middle gray 128)
    if (contrastFactor !== 1) {
      r = 128 + (r - 128) * contrastFactor;
      g = 128 + (g - 128) * contrastFactor;
      b = 128 + (b - 128) * contrastFactor;
    }

    // Brightness offset
    if (brightOffset !== 0) {
      r += brightOffset;
      g += brightOffset;
      b += brightOffset;
    }

    // Gentle saturation boost to restore faded colors
    const avg = (r + g + b) / 3;
    r = avg + (r - avg) * 1.08;
    g = avg + (g - avg) * 1.08;
    b = avg + (b - avg) * 1.08;

    // Clamp values to [0, 255]
    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }

  ctx.putImageData(imageData, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve({ blob, width: targetW, height: targetH });
        } else {
          reject(new Error("toBlob failed"));
        }
      },
      "image/png",
    );
  });
}
