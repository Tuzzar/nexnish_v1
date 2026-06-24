import { useEffect, useState } from "react";
import { Download, Loader2, Trash2 } from "lucide-react";
import { CompareSlider } from "./CompareSlider";
import { formatBytes, reductionPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CompressedItem } from "./types";

interface Props {
  item: CompressedItem;
  onRemove: (id: string) => void;
  onDownload: (item: CompressedItem) => void;
  onRename: (id: string, name: string) => void;
  onQualityChange: (id: string, quality: number) => void;
}

export function SelectedPreview({
  item,
  onRemove,
  onDownload,
  onRename,
  onQualityChange,
}: Props) {
  // Local state so the slider feels instant while the parent debounces recompression
  const [localQuality, setLocalQuality] = useState(item.quality);

  useEffect(() => {
    setLocalQuality(item.quality);
  }, [item.id, item.quality]);

  const reduction = item.compressedSize
    ? reductionPercent(item.originalSize, item.compressedSize)
    : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card animate-fade-in">
      {/* Filename */}
      <div className="border-b border-border/70 px-4 py-3 text-center">
        <h3 className="truncate text-sm sm:text-base font-bold text-foreground">
          {item.name}
        </h3>
      </div>

      {/* Before / After labels */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 text-sm">
        <div className="font-medium text-muted-foreground">
          Before:{" "}
          <span className="font-bold text-foreground tabular-nums">
            {formatBytes(item.originalSize)}
          </span>
        </div>
        <div className="font-medium text-muted-foreground">
          After:{" "}
          <span
            className={cn(
              "font-bold tabular-nums",
              item.compressedSize ? "text-success" : "text-foreground"
            )}
          >
            {item.compressedSize ? formatBytes(item.compressedSize) : "…"}
            {item.compressedSize && reduction > 0 ? ` (-${reduction}%)` : ""}
          </span>
        </div>
      </div>

      {/* Preview */}
      <div className="px-3 sm:px-4 pb-3 sm:pb-4">
        {item.compressedUrl ? (
          <div className="relative">
            <CompareSlider
              beforeSrc={item.originalUrl}
              afterSrc={item.compressedUrl}
              beforeLabel="Before"
              afterLabel="After"
            />
            {item.status === "compressing" && (
              <div className="pointer-events-none absolute left-3 bottom-3 z-30 flex items-center gap-1.5 rounded-lg bg-card/90 px-2.5 py-1.5 shadow-soft backdrop-blur-sm border border-border/50">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span className="text-[11px] font-semibold text-foreground">
                  Recompressing…
                </span>
              </div>
            )}
            {item.status === "error" && (
              <div className="pointer-events-none absolute left-3 bottom-3 z-30 rounded-lg bg-destructive/90 px-2.5 py-1.5 text-[11px] font-semibold text-destructive-foreground shadow-soft">
                Compression failed
              </div>
            )}
          </div>
        ) : (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-secondary flex items-center justify-center">
            {item.status === "compressing" && (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-[11px] font-medium text-muted-foreground">
                  Compressing…
                </span>
              </div>
            )}
            {item.status === "error" && (
              <span className="text-sm text-destructive">Compression failed</span>
            )}
          </div>
        )}
      </div>

      {/* Per-image quality slider — BELOW preview */}
      <div className="border-t border-border/70 px-4 sm:px-6 py-5">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm font-bold text-foreground tracking-tight">
            Compression quality
          </label>
          <span className="rounded-lg bg-gradient-primary px-2.5 py-1 text-xs font-bold text-primary-foreground shadow-soft tabular-nums">
            {localQuality}%
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={localQuality}
          onChange={(e) => {
            const q = Number(e.target.value);
            setLocalQuality(q);
            onQualityChange(item.id, q);
          }}
          className="w-full accent-primary cursor-pointer h-2"
        />
        <div className="mt-2 flex justify-between text-[11px] font-medium text-muted-foreground">
          <span>Smaller size</span>
          <span>Higher quality</span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex flex-col gap-3 border-t border-border/70 p-4 sm:flex-row sm:items-center bg-gradient-to-b from-transparent to-secondary/20">
        <input
          value={item.name}
          onChange={(e) => onRename(item.id, e.target.value)}
          className="flex-1 min-w-0 rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm font-medium focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/15 transition-all duration-200"
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove image"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-input bg-background px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 active:scale-95"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDownload(item)}
            disabled={item.status !== "done"}
            className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all duration-300 hover:shadow-glow hover:scale-[1.02] active:scale-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
