import { Check, Download, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { reductionPercent } from "@/lib/format";
import type { CompressedItem } from "./types";

interface Props {
  items: CompressedItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (item: CompressedItem) => void;
}

export function ThumbnailStrip({ items, selectedId, onSelect, onRemove, onDownload }: Props) {
  return (
    <div className="overflow-x-auto overflow-y-visible pb-3 pt-5 -mx-2 px-3 scrollbar-thin">
      <div className="flex gap-4 min-w-min">
        {items.map((item) => {
          const reduction = item.compressedSize
            ? reductionPercent(item.originalSize, item.compressedSize)
            : 0;
          const isSelected = item.id === selectedId;
          return (
            <div
              key={item.id}
              className={cn(
                "group relative flex-shrink-0 w-28 sm:w-32 flex flex-col gap-2 transition-transform duration-300",
                isSelected ? "scale-[1.06]" : ""
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className={cn(
                  "relative h-28 w-28 sm:h-32 sm:w-32 overflow-hidden rounded-xl bg-card transition-all duration-300",
                isSelected
                  ? "ring-[3px] ring-primary ring-offset-2 ring-offset-background shadow-glow"
                  : "border border-border/70 hover:border-primary/50 hover:shadow-soft hover:-translate-y-0.5"
              )}
              >
              {/* Selected check badge */}
              {isSelected && (
                <span className="absolute right-1 bottom-1 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-elegant ring-2 ring-background animate-fade-in">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
              {/* Image */}
              <img
                src={item.compressedUrl ?? item.originalUrl}
                alt={item.name}
                draggable={false}
                className="h-full w-full object-cover"
              />

              {/* Reduction overlay */}
              {item.status === "done" && reduction > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-foreground/40 backdrop-blur-[1px]">
                  <span className="text-lg sm:text-xl font-extrabold text-background drop-shadow-md tabular-nums">
                    -{reduction}%
                  </span>
                </div>
              )}

              {/* Filename */}
              <span className="absolute right-1 top-1 max-w-[70%] truncate rounded bg-foreground/70 px-1.5 py-0.5 text-[10px] font-semibold text-background">
                {item.name}
              </span>

              {/* Trash bin */}
              <span
                role="button"
                tabIndex={0}
                aria-label="Delete image"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(item.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    onRemove(item.id);
                  }
                }}
                className="absolute left-1 top-1 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-background/90 text-muted-foreground shadow-soft transition-all duration-200 hover:bg-destructive hover:text-destructive-foreground active:scale-90"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </span>
              </button>

              {/* Per-thumbnail download button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownload(item);
                }}
                disabled={item.status !== "done"}
                aria-label={`Download ${item.name}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-primary px-2 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-soft transition-all duration-200 hover:shadow-glow hover:scale-[1.03] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-3 w-3" />
                Download
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
