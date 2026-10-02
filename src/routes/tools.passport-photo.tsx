import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  Download,
  Grid3X3,
  ImageIcon,
  Loader2,
  RefreshCw,
  Sliders,
  Scissors,
  Upload,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { celebrate } from "@/lib/celebrate";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/passport-photo")({
  head: () => ({
    meta: [
      { title: "Passport Photo Maker — Free AI Background & Size Generator | NexNish" },
      {
        name: "description",
        content:
          "Create standard passport, visa and stamp photos with auto AI background removal, white/blue background colors, and printable 4x6 sheet download.",
      },
      { property: "og:title", content: "Passport Photo Maker — NexNish" },
      {
        property: "og:description",
        content:
          "Convert portrait photos to official passport size photos with auto background removal and white or blue background.",
      },
    ],
  }),
  component: PassportPhotoPage,
});

interface Preset {
  id: string;
  name: string;
  badge: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  description: string;
}

const PRESETS: Preset[] = [
  {
    id: "bd-passport",
    name: "Bangladesh / Standard Passport",
    badge: "45 × 35 mm",
    widthMm: 35,
    heightMm: 45,
    widthPx: 600,
    heightPx: 771,
    description: "Standard for Bangladesh e-Passport, MRP, visas & jobs.",
  },
  {
    id: "us-visa",
    name: "US / Universal Visa (2×2 inch)",
    badge: "51 × 51 mm",
    widthMm: 51,
    heightMm: 51,
    widthPx: 600,
    heightPx: 600,
    description: "Standard 2x2 inch for US Visa, India, Schengen & Green Card.",
  },
  {
    id: "stamp-size",
    name: "Stamp Size Photo",
    badge: "25 × 20 mm",
    widthMm: 20,
    heightMm: 25,
    widthPx: 480,
    heightPx: 600,
    description: "Commonly required for school, college & job applications.",
  },
];

const COLOR_PRESETS = [
  { label: "White (Standard)", value: "#ffffff", border: "border-gray-300" },
  { label: "Passport Blue", value: "#2563eb", border: "border-blue-600" },
  { label: "Light Blue", value: "#60a5fa", border: "border-blue-300" },
  { label: "Off-White", value: "#f3f4f6", border: "border-gray-200" },
  { label: "Red", value: "#dc2626", border: "border-red-600" },
];

function PassportPhotoPage() {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("passport-photo");
  const [fileSize, setFileSize] = useState<number>(0);
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Styling & positioning options
  const [selectedPreset, setSelectedPreset] = useState<Preset>(PRESETS[0]);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [useCutout, setUseCutout] = useState(true);
  const [zoom, setZoom] = useState(1.15);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [showFaceGuide, setShowFaceGuide] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Dragging the photo on the canvas
  const isMouseDownRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (cutoutUrl) URL.revokeObjectURL(cutoutUrl);
    };
  }, [originalUrl, cutoutUrl]);

  // Load image whenever active image changes
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { widthPx, heightPx } = selectedPreset;
    canvas.width = widthPx;
    canvas.height = heightPx;

    // 1. Draw solid background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, widthPx, heightPx);

    // 2. Draw photo if loaded
    const img = loadedImageRef.current;
    if (img) {
      ctx.save();
      // Center origin
      ctx.translate(widthPx / 2 + panX, heightPx / 2 + panY);
      ctx.scale(zoom, zoom);

      // Fit to cover aspect ratio
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = widthPx / heightPx;
      let drawW: number, drawH: number;

      if (imgAspect > canvasAspect) {
        drawH = heightPx;
        drawW = drawH * imgAspect;
      } else {
        drawW = widthPx;
        drawH = drawW / imgAspect;
      }

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }
  }, [selectedPreset, bgColor, zoom, panX, panY]);

  // Load and render image when source changes
  useEffect(() => {
    const activeUrl = useCutout && cutoutUrl ? cutoutUrl : originalUrl;
    if (!activeUrl) {
      loadedImageRef.current = null;
      renderCanvas();
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImageRef.current = img;
      renderCanvas();
    };
    img.src = activeUrl;
  }, [cutoutUrl, originalUrl, useCutout, renderCanvas]);

  // Re-render canvas when options change
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas, showFaceGuide]);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }

    setError(null);
    setFileName(file.name.replace(/\.[^/.]+$/, ""));
    setFileSize(file.size);

    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (cutoutUrl) URL.revokeObjectURL(cutoutUrl);

    const orig = URL.createObjectURL(file);
    setOriginalUrl(orig);
    setCutoutUrl(null);
    setZoom(1.15);
    setPanX(0);
    setPanY(0);

    // Start auto background removal
    setIsProcessing(true);
    setProcessStatus("Initializing AI segmentation model...");

    try {
      const { removeBackground } = await import("@imgly/background-removal");
      setProcessStatus("Removing background with AI...");
      const blob = await removeBackground(file, {
        progress: (_key: string, current: number, total: number) => {
          if (total > 0) {
            const pct = Math.round((current / total) * 100);
            setProcessStatus(`Processing image... ${pct}%`);
          }
        },
      });

      const cutout = URL.createObjectURL(blob);
      setCutoutUrl(cutout);
      setUseCutout(true);
      celebrate("Background removed!", "Ready for passport sizing");
    } catch (err) {
      console.error("AI background removal error:", err);
      setError(
        "Auto background removal failed. You can still use the original photo with zoom & crop.",
      );
      setUseCutout(false);
    } finally {
      setIsProcessing(false);
      setProcessStatus("");
    }
  };

  // Drag photo to pan inside canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isMouseDownRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { x: panX, y: panY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isMouseDownRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPanX(panStartRef.current.x + dx * 1.5);
    setPanY(panStartRef.current.y + dy * 1.5);
  };

  const handleMouseUp = () => {
    isMouseDownRef.current = false;
  };

  // Download Single Passport Photo
  const downloadSingle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileName}-passport-${selectedPreset.badge.replace(/\s+/g, "")}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      celebrate("Photo Downloaded!", "Single passport photo saved");
    }, "image/png");
  };

  // Download Printable 4x6 Sheet (1800 x 1200 px at 300 DPI)
  const downloadPrintSheet = () => {
    const sourceCanvas = canvasRef.current;
    if (!sourceCanvas) return;

    const sheetCanvas = document.createElement("canvas");
    // Standard 4x6" print at 300 DPI is 1800 x 1200 px
    const sheetW = 1800;
    const sheetH = 1200;
    sheetCanvas.width = sheetW;
    sheetCanvas.height = sheetH;

    const ctx = sheetCanvas.getContext("2d");
    if (!ctx) return;

    // Fill white paper background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Calculate grid layout (e.g. 4 columns x 2 rows = 8 photos, or 3 cols x 2 rows = 6 photos)
    const cols = selectedPreset.id === "us-visa" ? 3 : 4;
    const rows = 2;
    const targetW = selectedPreset.id === "us-visa" ? 480 : 380;
    const targetH = Math.round(targetW * (selectedPreset.heightPx / selectedPreset.widthPx));

    const totalGridW = cols * targetW;
    const totalGridH = rows * targetH;
    const startX = (sheetW - totalGridW) / 2;
    const startY = (sheetH - totalGridH) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * targetW;
        const y = startY + r * targetH;

        // Draw photo
        ctx.drawImage(sourceCanvas, x, y, targetW, targetH);

        // Draw thin light crop border
        ctx.strokeStyle = "#e5e7eb";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, targetW, targetH);
      }
    }

    // Header label on print sheet
    ctx.fillStyle = "#9ca3af";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `NexNish Passport Photo Sheet (4x6" at 300 DPI) — Size: ${selectedPreset.badge}`,
      sheetW / 2,
      sheetH - 25,
    );

    sheetCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}-printable-4x6-sheet.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        celebrate("Print Sheet Ready!", "4x6 photo sheet saved");
      },
      "image/jpeg",
      0.95,
    );
  };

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
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> All
          tools
        </Link>

        {/* Hero Header */}
        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary shadow-soft">
            <Camera className="h-3.5 w-3.5" /> AI Passport & Visa Photo Maker
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Create <span className="gradient-text">Passport Photos</span> in Seconds
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Upload your portrait — our browser-based AI removes the background, applies official
            white/blue colors, and formats exact passport sizes. 100% private.
          </p>
        </header>

        {/* Main Workspace Card */}
        <div className="mt-10 rounded-3xl border border-border bg-card/90 p-5 shadow-elevated backdrop-blur sm:p-8">
          {!originalUrl ? (
            /* Upload Dropzone */
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const files = e.dataTransfer.files;
                if (files && files[0]) handleFileSelect(files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-all",
                isDragging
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
                    handleFileSelect(e.target.files[0]);
                  }
                }}
              />
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-110 shadow-soft">
                <Upload className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">Upload your photo</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Drag & drop your portrait photo here, or click to browse. Supports JPG, PNG, and
                WebP.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-surface px-3 py-1 border border-border">
                  AI Background Removal
                </span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">
                  BD 45x35mm
                </span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">
                  US 2x2 inch
                </span>
                <span className="rounded-full bg-surface px-3 py-1 border border-border">
                  Zero Server Uploads
                </span>
              </div>
            </div>
          ) : (
            /* Active Editor Interface */
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Column: Interactive Canvas & Guide */}
              <div className="flex flex-col items-center justify-center lg:col-span-6">
                {/* Canvas Container with Biometric Guide Overlay */}
                <div className="relative overflow-hidden rounded-2xl border-2 border-border/80 bg-neutral-100 p-2 shadow-card dark:bg-neutral-900">
                  <canvas
                    ref={canvasRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className="cursor-move rounded-xl shadow-sm transition-all"
                    style={{
                      maxHeight: "420px",
                      width: "auto",
                      aspectRatio: `${selectedPreset.widthPx} / ${selectedPreset.heightPx}`,
                    }}
                  />

                  {/* Biometric Face Guide Overlay */}
                  {showFaceGuide && (
                    <div className="pointer-events-none absolute inset-2 flex flex-col items-center justify-center">
                      <div className="relative h-4/5 w-3/5 rounded-[50%] border-2 border-dashed border-red-500/70 shadow-glow">
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
                          Top of Head
                        </span>
                        <div className="absolute top-[40%] w-full border-t border-dotted border-blue-500/80">
                          <span className="absolute right-1 -top-4 text-[9px] font-semibold text-blue-500">
                            Eye Level
                          </span>
                        </div>
                        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
                          Chin Level
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Processing Spinner Overlay */}
                  {isProcessing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
                      <Loader2 className="h-10 w-10 animate-spin text-primary" />
                      <p className="mt-3 font-medium text-sm text-foreground">{processStatus}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Running client-side AI...
                      </p>
                    </div>
                  )}
                </div>

                {/* Canvas Quick Controls */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Sliders className="h-3.5 w-3.5 text-primary" /> Drag photo to reposition
                  </span>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setShowFaceGuide(!showFaceGuide)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-medium transition-colors",
                      showFaceGuide
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {showFaceGuide ? "Hide Face Guide" : "Show Face Guide"}
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1.15);
                      setPanX(0);
                      setPanY(0);
                    }}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <RefreshCw className="h-3 w-3" /> Reset Position
                  </button>
                </div>
              </div>

              {/* Right Column: Customization Controls */}
              <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
                <div className="space-y-6">
                  {/* Error Notification if any */}
                  {error && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                      {error}
                    </div>
                  )}

                  {/* 1. Passport Size Preset Selector */}
                  <div>
                    <Label className="font-display text-sm font-semibold">
                      1. Select Photo Size
                    </Label>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      {PRESETS.map((preset) => {
                        const isSelected = selectedPreset.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setSelectedPreset(preset)}
                            className={cn(
                              "flex flex-col rounded-xl border p-3 text-left transition-all",
                              isSelected
                                ? "border-primary bg-primary/5 shadow-soft"
                                : "border-border hover:border-primary/40 bg-card",
                            )}
                          >
                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                              {preset.badge}
                            </span>
                            <span className="mt-1 font-display text-xs font-semibold leading-snug">
                              {preset.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {selectedPreset.description}
                    </p>
                  </div>

                  {/* 2. Background Color Picker */}
                  <div>
                    <div className="flex items-center justify-between">
                      <Label className="font-display text-sm font-semibold">
                        2. Background Color
                      </Label>
                      {cutoutUrl && (
                        <button
                          type="button"
                          onClick={() => setUseCutout(!useCutout)}
                          className="text-xs text-muted-foreground hover:text-primary underline"
                        >
                          {useCutout ? "Use Original Background" : "Use AI Cutout"}
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {COLOR_PRESETS.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setBgColor(color.value)}
                          className={cn(
                            "group flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                            bgColor === color.value
                              ? "border-primary bg-primary/10 text-primary shadow-sm"
                              : "border-border bg-card text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <span
                            className={cn("h-3.5 w-3.5 rounded-full border", color.border)}
                            style={{ backgroundColor: color.value }}
                          />
                          {color.label}
                        </button>
                      ))}

                      {/* Custom Hex Picker */}
                      <div className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-1">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                          title="Custom Color"
                        />
                        <span className="text-[11px] uppercase font-mono text-muted-foreground">
                          {bgColor}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Zoom / Scale Slider */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <Label className="font-display text-sm font-semibold">3. Zoom & Scale</Label>
                      <span className="font-mono text-muted-foreground">
                        {Math.round(zoom * 100)}%
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <ZoomOut className="h-4 w-4 text-muted-foreground" />
                      <Slider
                        value={[zoom]}
                        min={0.6}
                        max={2.5}
                        step={0.02}
                        onValueChange={(val) => setZoom(val[0])}
                        className="flex-1"
                      />
                      <ZoomIn className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  {/* 4. Fine-tuning Pan X & Y */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs font-medium text-muted-foreground mb-1.5">
                        <span>Move Left/Right</span>
                        <span className="font-mono">{Math.round(panX)}px</span>
                      </div>
                      <Slider
                        value={[panX]}
                        min={-200}
                        max={200}
                        step={1}
                        onValueChange={(val) => setPanX(val[0])}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium text-muted-foreground mb-1.5">
                        <span>Move Up/Down</span>
                        <span className="font-mono">{Math.round(panY)}px</span>
                      </div>
                      <Slider
                        value={[panY]}
                        min={-200}
                        max={200}
                        step={1}
                        onValueChange={(val) => setPanY(val[0])}
                      />
                    </div>
                  </div>
                </div>

                {/* Download Action Buttons */}
                <div className="border-t border-border pt-6 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={downloadSingle}
                      size="lg"
                      disabled={isProcessing}
                      className="flex-1 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-95"
                    >
                      <Download className="mr-2 h-4 w-4" /> Download Single Photo (PNG)
                    </Button>

                    <Button
                      onClick={downloadPrintSheet}
                      size="lg"
                      variant="outline"
                      disabled={isProcessing}
                      className="flex-1 border-primary/40 hover:bg-primary/5"
                    >
                      <Grid3X3 className="mr-2 h-4 w-4 text-primary" /> Download 4×6" Print Sheet
                    </Button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span>
                      File: {fileName} ({formatBytes(fileSize)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOriginalUrl(null);
                        setCutoutUrl(null);
                        setError(null);
                      }}
                      className="text-primary hover:underline"
                    >
                      Upload New Photo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Feature Highlights & Guidelines */}
        <section className="mt-16 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Scissors className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">Automatic AI Segmentation</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Detects hair, clothes, and shoulders with high accuracy and strips the background
              right in your browser.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">
              Official Passport Guidelines
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Preset dimensions for Bangladesh e-Passport (45×35mm), US/Universal Visa (2×2"), and
              Stamp sizes at crisp 300 DPI.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">
              Printable 4×6" Photo Sheet
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Export 6-8 photos laid out on a standard 4x6 inch studio paper size with cutting
              guides to save printing costs.
            </p>
          </div>
        </section>

        {/* Tips for a Perfect Passport Photo */}
        <section className="mt-12 rounded-2xl border border-border bg-surface/50 p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold">
            Tips for a 100% Compliant Passport Photo
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Face Forward:</strong> Look directly into the camera with both ears and
                shoulders visible.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Neutral Expression:</strong> Keep your mouth closed and eyes completely
                open.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Good Lighting:</strong> Ensure even lighting on your face with no heavy
                shadows on the cheeks or neck.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Contrasting Clothes:</strong> Wear colored clothes so you stand out cleanly
                against a white or blue background.
              </span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
