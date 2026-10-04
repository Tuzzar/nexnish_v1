import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Trash2, Copy, Check, PenTool, Sparkles, Sliders, Shield } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { celebrate } from "@/lib/celebrate";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/signature-pad")({
  head: () => ({
    meta: [
      { title: "Digital Signature Pad — NexNish" },
      {
        name: "description",
        content: "Draw, customize and download smooth transparent digital signatures for PDFs, documents and contracts for free in your browser.",
      },
      { property: "og:title", content: "Digital Signature Pad — NexNish" },
      {
        property: "og:description",
        content: "Create crisp, transparent digital signatures instantly without signup or server uploads.",
      },
    ],
  }),
  component: SignaturePadPage,
});

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; width: number };

const PRESET_COLORS = [
  { name: "Ink Black", value: "#0b0b0e" },
  { name: "Navy Blue", value: "#0f2c59" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Sunset Orange", value: "#f26a1f" },
];

function SignaturePadPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  const [penColor, setPenColor] = useState<string>("#0b0b0e");
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const isDrawingRef = useRef(false);

  // Redraw canvas whenever strokes change or baseline toggles
  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Optional visual baseline
    if (showBaseline) {
      ctx.save();
      ctx.strokeStyle = "rgba(156, 163, 175, 0.4)";
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      const y = Math.floor(canvas.height * 0.75);
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(canvas.width - 30, y);
      ctx.stroke();

      ctx.fillStyle = "rgba(156, 163, 175, 0.6)";
      ctx.font = "12px sans-serif";
      ctx.fillText("Sign above the line", 32, y + 20);
      ctx.restore();
    }

    // Draw all completed strokes
    const allStrokes = [...strokes, ...(currentStroke.length > 0 ? [{ points: currentStroke, color: penColor, width: strokeWidth }] : [])];

    for (const stroke of allStrokes) {
      if (stroke.points.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

      for (let i = 1; i < stroke.points.length; i++) {
        const p1 = stroke.points[i - 1];
        const p2 = stroke.points[i];
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    redraw();
  }, [strokes, currentStroke, showBaseline]);

  // Canvas size setup with devicePixelRatio for ultra-sharp high-DPI lines
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    // Internal resolution
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
    redraw();
  }, []);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasCoords(e);
    setCurrentStroke([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const pt = getCanvasCoords(e);
    setCurrentStroke((prev) => [...prev, pt]);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    if (currentStroke.length > 0) {
      setStrokes((prev) => [...prev, { points: currentStroke, color: penColor, width: strokeWidth }]);
      setCurrentStroke([]);
    }
  };

  const undo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const clear = () => {
    setStrokes([]);
    setCurrentStroke([]);
  };

  // Generate cropped export canvas (transparent or solid white)
  const getExportCanvas = (background: "transparent" | "white"): HTMLCanvasElement | null => {
    if (strokes.length === 0) return null;

    // Find bounding box of all strokes
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const stroke of strokes) {
      for (const p of stroke.points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    }

    const padding = 20;
    const width = Math.max(100, Math.ceil(maxX - minX + padding * 2));
    const height = Math.max(60, Math.ceil(maxY - minY + padding * 2));

    const exportCanvas = document.createElement("canvas");
    const dpr = 2; // Export crisp 2x resolution
    exportCanvas.width = width * dpr;
    exportCanvas.height = height * dpr;

    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return null;

    ctx.scale(dpr, dpr);

    if (background === "white") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }

    const offsetX = padding - minX;
    const offsetY = padding - minY;

    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x + offsetX, stroke.points[0].y + offsetY);

      for (let i = 1; i < stroke.points.length; i++) {
        const p1 = stroke.points[i - 1];
        const p2 = stroke.points[i];
        const midX = (p1.x + p2.x) / 2 + offsetX;
        const midY = (p1.y + p2.y) / 2 + offsetY;
        ctx.quadraticCurveTo(p1.x + offsetX, p1.y + offsetY, midX, midY);
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x + offsetX, last.y + offsetY);
      ctx.stroke();
      ctx.restore();
    }

    return exportCanvas;
  };

  const downloadPNG = (transparent: boolean) => {
    const canvas = getExportCanvas(transparent ? "transparent" : "white");
    if (!canvas) {
      toast.error("Please sign on the canvas first!");
      return;
    }

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = transparent ? "signature-transparent.png" : "signature-white.png";
    a.click();
    celebrate("Signature downloaded!", transparent ? "Saved as transparent PNG" : "Saved with white background");
  };

  const copyToClipboard = async () => {
    const canvas = getExportCanvas("transparent");
    if (!canvas) {
      toast.error("Please sign on the canvas first!");
      return;
    }

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        celebrate("Signature copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      });
    } catch {
      toast.error("Clipboard copy not supported in this browser. Please download PNG.");
    }
  };

  const downloadSVG = () => {
    if (strokes.length === 0) {
      toast.error("Please sign on the canvas first!");
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const stroke of strokes) {
      for (const p of stroke.points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    }

    const padding = 20;
    const width = Math.max(100, Math.ceil(maxX - minX + padding * 2));
    const height = Math.max(60, Math.ceil(maxY - minY + padding * 2));
    const offsetX = padding - minX;
    const offsetY = padding - minY;

    let svgPaths = "";
    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      let d = `M ${(stroke.points[0].x + offsetX).toFixed(1)} ${(stroke.points[0].y + offsetY).toFixed(1)}`;
      for (let i = 1; i < stroke.points.length; i++) {
        const p1 = stroke.points[i - 1];
        const p2 = stroke.points[i];
        const midX = ((p1.x + p2.x) / 2 + offsetX).toFixed(1);
        const midY = ((p1.y + p2.y) / 2 + offsetY).toFixed(1);
        d += ` Q ${(p1.x + offsetX).toFixed(1)} ${(p1.y + offsetY).toFixed(1)} ${midX} ${midY}`;
      }
      const last = stroke.points[stroke.points.length - 1];
      d += ` L ${(last.x + offsetX).toFixed(1)} ${(last.y + offsetY).toFixed(1)}`;

      svgPaths += `<path d="${d}" fill="none" stroke="${stroke.color}" stroke-width="${stroke.width}" stroke-linecap="round" stroke-linejoin="round" />`;
    }

    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${svgPaths}</svg>`;
    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "signature.svg";
    a.click();
    URL.revokeObjectURL(url);
    celebrate("Vector SVG downloaded!");
  };

  const hasStrokes = strokes.length > 0;

  return (
    <ToolShell
      title="Digital Signature Pad"
      description="Draw a smooth, ultra-crisp digital signature right in your browser. Download as transparent PNG or vector SVG with zero server uploads."
    >
      <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface/50 p-4">
          {/* Colors */}
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground mr-1">Ink Color:</Label>
            <div className="flex items-center gap-1.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setPenColor(c.value)}
                  className={`h-7 w-7 rounded-full border transition-all ${
                    penColor === c.value
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110"
                      : "border-border hover:scale-105"
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                  aria-label={c.name}
                />
              ))}
              <input
                type="color"
                value={penColor}
                onChange={(e) => setPenColor(e.target.value)}
                className="h-7 w-7 cursor-pointer rounded-full border border-border bg-transparent p-0"
                title="Custom color"
              />
            </div>
          </div>

          {/* Stroke Width */}
          <div className="flex items-center gap-3 min-w-[180px]">
            <Sliders className="h-4 w-4 text-muted-foreground" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Thickness</span>
                <span>{strokeWidth}px</span>
              </div>
              <Slider
                value={[strokeWidth]}
                min={1}
                max={7}
                step={0.5}
                onValueChange={(val) => setStrokeWidth(val[0])}
              />
            </div>
          </div>

          {/* Toggle Baseline */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBaseline((v) => !v)}
              className="text-xs"
            >
              {showBaseline ? "Hide Guide Line" : "Show Guide Line"}
            </Button>
          </div>
        </div>

        {/* Signature Canvas Area */}
        <div className="relative rounded-2xl border-2 border-dashed border-border bg-white shadow-soft transition-colors">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-[280px] w-full touch-none cursor-crosshair rounded-2xl"
            style={{ width: "100%", height: "280px" }}
          />

          {!hasStrokes && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-gray-400">
              <PenTool className="h-8 w-8 opacity-40 mb-2 animate-bounce" />
              <p className="text-sm font-medium">Draw your signature with mouse, pen or finger here</p>
            </div>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={undo}
              disabled={!hasStrokes}
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Undo
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              disabled={!hasStrokes}
              className="gap-1.5 text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyToClipboard}
              disabled={!hasStrokes}
              className="gap-1.5"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Image"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadSVG}
              disabled={!hasStrokes}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> Vector SVG
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadPNG(false)}
              disabled={!hasStrokes}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> White PNG
            </Button>
            <Button
              size="sm"
              onClick={() => downloadPNG(true)}
              disabled={!hasStrokes}
              className="gap-1.5 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5" /> Transparent PNG
            </Button>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface/40 p-4 text-xs text-muted-foreground">
          <Shield className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
          <p>
            <strong className="text-foreground">100% Secure & Private:</strong> Your signature is processed directly inside your browser’s HTML5 canvas engine. It is never saved on any server or database. Transparent PNGs can be directly inserted into Google Docs, Microsoft Word, or PDF signers.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
