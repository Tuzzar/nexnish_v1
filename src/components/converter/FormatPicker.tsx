import { FORMAT_LABEL, type TargetFormat } from "./converter";
import { cn } from "@/lib/utils";

const FORMATS: TargetFormat[] = ["jpeg", "png", "webp", "svg"];

export function FormatPicker({
  value,
  onChange,
}: {
  value: TargetFormat;
  onChange: (f: TargetFormat) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {FORMATS.map((f) => {
        const active = f === value;
        return (
          <button
            key={f}
            type="button"
            onClick={() => onChange(f)}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm font-bold tracking-wide transition-all duration-200 active:scale-95",
              active
                ? "border-transparent bg-gradient-primary text-primary-foreground shadow-elegant"
                : "border-input bg-background text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            {FORMAT_LABEL[f]}
          </button>
        );
      })}
    </div>
  );
}
