import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/tools/image-compressor")({
  head: () => ({
    meta: [
      { title: "Image Compressor — NexNish" },
      { name: "description", content: "Compress JPG/PNG images in your browser — fast and private." },
    ],
  }),
  component: ImageCompressor,
});

type Result = { url: string; size: number; name: string };

function ImageCompressor() {
  const [original, setOriginal] = useState<{ url: string; size: number; name: string } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [quality, setQuality] = useState(70);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    setOriginal({ url: URL.createObjectURL(file), size: file.size, name: file.name });
    await compress(file, quality);
  };

  const compress = async (file: File, q: number) => {
    setBusy(true);
    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej();
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      const blob: Blob = await new Promise((res) =>
        canvas.toBlob((b) => res(b!), "image/jpeg", q / 100),
      );
      setResult({ url: URL.createObjectURL(blob), size: blob.size, name: file.name.replace(/\.[^.]+$/, "") + ".jpg" });
    } finally {
      setBusy(false);
    }
  };

  const reCompress = async () => {
    if (!original) return;
    const res = await fetch(original.url);
    const blob = await res.blob();
    await compress(new File([blob], original.name), quality);
  };

  const fmt = (b: number) => (b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`);

  return (
    <ToolShell
      title="Image Compressor"
      description="Compress JPG/PNG images right in your browser. Nothing is uploaded."
    >
      <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-background p-10 text-center hover:border-primary/50">
        <Upload className="h-6 w-6 text-primary" />
        <span className="text-sm font-medium">Click to upload an image</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </label>

      {original && (
        <div className="mt-8 space-y-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <Label>Quality</Label>
              <span className="font-mono text-sm text-primary">{quality}%</span>
            </div>
            <Slider
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
              onValueCommit={() => reCompress()}
              min={10}
              max={100}
              step={5}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Preview label="Original" url={original.url} size={original.size} fmt={fmt} />
            {result && <Preview label="Compressed" url={result.url} size={result.size} fmt={fmt} />}
          </div>

          {result && (
            <Button asChild>
              <a href={result.url} download={result.name}>
                <Download /> Download {busy ? "…" : `(${fmt(result.size)})`}
              </a>
            </Button>
          )}
        </div>
      )}
    </ToolShell>
  );
}

function Preview({ label, url, size, fmt }: { label: string; url: string; size: number; fmt: (b: number) => string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <img src={url} alt={label} className="aspect-video w-full object-contain bg-muted" />
      <div className="flex items-center justify-between p-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{fmt(size)}</span>
      </div>
    </div>
  );
}
