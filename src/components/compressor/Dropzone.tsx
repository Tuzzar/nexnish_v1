import { useCallback, useRef, useState } from "react";
import { Upload, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
}

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export function Dropzone({ onFiles }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList).filter((f) => ACCEPTED.includes(f.type));
      if (files.length) onFiles(files);
    },
    [onFiles]
  );

  return (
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
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-5 rounded-3xl border-2 border-dashed bg-card/60 backdrop-blur-sm p-12 sm:p-20 cursor-pointer overflow-hidden",
        "transition-all duration-500 ease-out",
        "hover:border-primary/60 hover:bg-card/80 hover:shadow-elegant hover:-translate-y-0.5",
        isDragging
          ? "border-primary bg-accent/50 shadow-glow scale-[1.02]"
          : "border-border/70"
      )}
    >
      {/* Decorative glow */}
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-2/3 rounded-full bg-gradient-primary blur-3xl opacity-20" />
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/jpg,image/png,image/webp"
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
          Drop images to compress
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          or click to browse · JPG, PNG, WebP supported
        </p>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        className="relative rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background shadow-soft transition-all duration-300 hover:scale-105 hover:shadow-elegant active:scale-100"
      >
        Choose files
      </button>
    </div>
  );
}
