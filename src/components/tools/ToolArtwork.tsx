import type { ComponentType } from "react";

export function ToolArtwork({ slug, className = "" }: { slug: string; className?: string }) {
  const ArtworkComponent = ARTWORK_MAP[slug] || DefaultArtwork;
  return (
    <div
      className={`relative flex h-36 w-full items-center justify-center overflow-hidden bg-gradient-to-b from-primary/[0.04] via-surface/40 to-surface/80 border-b border-border/40 transition-colors duration-500 group-hover:from-primary/[0.09] ${className}`}
    >
      {/* Subtle ambient lighting */}
      <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 h-24 w-44 rounded-full bg-primary/15 blur-2xl opacity-60 transition-all duration-500 group-hover:opacity-100 group-hover:scale-110" />

      {/* Fine technical grid texture for modern enterprise feel */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Floating Artwork */}
      <div className="relative z-10 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        <ArtworkComponent />
      </div>
    </div>
  );
}

// 1. Invoice Generator Artwork
function InvoiceArtwork() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Floating Document Sheet */}
      <div className="relative w-44 rounded-lg border border-border/80 bg-card/95 p-2.5 shadow-md backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-[9px] font-black uppercase tracking-wider text-primary">INVOICE</span>
          </div>
          <span className="rounded bg-emerald-500/15 px-1 py-0.2 text-[8px] font-bold text-emerald-500">PAID</span>
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="flex justify-between items-center text-[8px]">
            <div className="h-1.5 w-16 rounded bg-muted-foreground/20" />
            <span className="font-mono text-foreground font-semibold">৳ 35,000</span>
          </div>
          <div className="flex justify-between items-center text-[8px]">
            <div className="h-1.5 w-10 rounded bg-muted-foreground/20" />
            <span className="font-mono text-foreground font-semibold">৳ 12,000</span>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-1 text-[9px] font-bold">
          <span className="text-muted-foreground text-[8px]">Total Due</span>
          <span className="font-mono text-primary font-extrabold">৳ 47,000</span>
        </div>
      </div>
    </div>
  );
}

// 2. PDF Merger & Splitter Artwork
function PdfToolsArtwork() {
  return (
    <div className="relative flex items-center justify-center gap-2">
      {/* Left PDF Card */}
      <div className="-rotate-6 w-16 rounded-md border border-border/80 bg-card/90 p-2 shadow-sm transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-rotate-12">
        <div className="flex items-center gap-1 mb-1">
          <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          <span className="text-[7px] font-mono font-bold text-rose-500">PDF</span>
        </div>
        <div className="space-y-1">
          <div className="h-1 w-10 rounded bg-muted-foreground/25" />
          <div className="h-1 w-6 rounded bg-muted-foreground/25" />
        </div>
      </div>

      {/* Central Merge Connector */}
      <div className="z-10 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform duration-300 group-hover:scale-110">
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
      </div>

      {/* Right PDF Card */}
      <div className="rotate-6 w-16 rounded-md border border-border/80 bg-card/90 p-2 shadow-sm transition-transform duration-300 group-hover:translate-x-1.5 group-hover:rotate-12">
        <div className="flex items-center gap-1 mb-1">
          <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          <span className="text-[7px] font-mono font-bold text-rose-500">PDF</span>
        </div>
        <div className="space-y-1">
          <div className="h-1 w-10 rounded bg-muted-foreground/25" />
          <div className="h-1 w-7 rounded bg-muted-foreground/25" />
        </div>
      </div>
    </div>
  );
}

// 3. Digital Signature Pad Artwork
function SignaturePadArtwork() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="w-48 rounded-xl border border-border/80 bg-card/90 p-2.5 shadow-md backdrop-blur-sm">
        <div className="flex items-center justify-between pb-1 border-b border-dashed border-border/60 text-[8px] text-muted-foreground">
          <span className="font-mono">Signature</span>
          <span className="text-emerald-500 font-bold">100% Vector</span>
        </div>

        {/* Calligraphy Signature Line */}
        <div className="relative h-10 flex items-center justify-center">
          <svg className="h-8 w-full" viewBox="0 0 160 40" fill="none">
            <path
              d="M 12 28 Q 28 6 42 24 T 72 12 T 98 28 Q 118 4 134 22 T 152 18"
              stroke="#f26a1f"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="drop-shadow-[0_2px_8px_rgba(242,106,31,0.55)] transition-all duration-300 group-hover:stroke-primary"
            />
          </svg>
          {/* Gold Stylus Nib */}
          <div className="absolute right-2.5 top-1 h-3 w-1 rounded-full bg-amber-400 rotate-45 shadow-sm" />
        </div>
      </div>
    </div>
  );
}

// 4. Image Compressor Artwork
function ImageCompressorArtwork() {
  return (
    <div className="flex items-center justify-center gap-2.5">
      {/* Before Pill */}
      <div className="flex flex-col items-center rounded-lg border border-border/70 bg-card/80 px-2 py-1 shadow-sm">
        <span className="text-[7px] uppercase tracking-wider text-muted-foreground">Original</span>
        <span className="font-mono text-xs font-bold text-rose-500">5.4 MB</span>
      </div>

      {/* Reduction Beam */}
      <div className="flex flex-col items-center gap-0.5">
        <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.2 text-[8px] font-bold text-emerald-500">
          -88%
        </span>
        <svg className="h-4 w-4 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>

      {/* After Pill */}
      <div className="flex flex-col items-center rounded-lg border border-primary/40 bg-card px-2.5 py-1 shadow-glow">
        <span className="text-[7px] uppercase tracking-wider text-emerald-500 font-bold">Optimized</span>
        <span className="font-mono text-xs font-bold text-foreground">640 KB</span>
      </div>
    </div>
  );
}

// 5. Image Format Converter Artwork
function ImageConverterArtwork() {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <div className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-bold text-blue-500 shadow-sm transition-transform duration-300 group-hover:-translate-x-1">
        JPG
      </div>
      <div className="grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-primary">
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      </div>
      <div className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-bold text-emerald-500 shadow-sm">
        PNG
      </div>
      <div className="grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-primary">
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <div className="rounded-md border border-primary/50 bg-card px-2 py-1 text-[11px] font-bold text-orange-500 shadow-glow transition-transform duration-300 group-hover:translate-x-1">
        WebP
      </div>
    </div>
  );
}

// 6. Background Remover Artwork
function BgRemoverArtwork() {
  return (
    <div className="relative flex h-18 w-44 overflow-hidden rounded-xl border border-border/80 shadow-md">
      {/* Left side: Solid gradient background with subject */}
      <div className="relative flex-1 bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
        <div className="h-10 w-8 rounded-full bg-white/90 shadow-sm" />
        <span className="absolute bottom-1 text-[7px] font-bold text-white/90">Original</span>
      </div>

      {/* Center Divider Cutout */}
      <div className="relative z-10 w-0.5 bg-white shadow-glow">
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 grid h-4 w-4 place-items-center rounded-full bg-primary text-[9px] text-primary-foreground shadow-sm">
          ✂
        </div>
      </div>

      {/* Right side: Transparent checkerboard with subject */}
      <div
        className="relative flex-1 flex items-center justify-center bg-card"
        style={{
          backgroundImage: "radial-gradient(#9ca3af 1px, transparent 1px)",
          backgroundSize: "6px 6px",
        }}
      >
        <div className="h-10 w-8 rounded-full bg-white/95 shadow-glow" />
        <span className="absolute bottom-1 text-[7px] font-bold text-primary">Cutout</span>
      </div>
    </div>
  );
}

// 7. Word & Character Counter Artwork
function WordCounterArtwork() {
  return (
    <div className="grid grid-cols-3 gap-2 w-48">
      <div className="rounded-lg border border-border/80 bg-card p-1.5 text-center shadow-sm">
        <span className="block text-[7px] text-muted-foreground uppercase">Words</span>
        <span className="font-mono text-xs font-bold text-primary">1,420</span>
      </div>
      <div className="rounded-lg border border-border/80 bg-card p-1.5 text-center shadow-sm">
        <span className="block text-[7px] text-muted-foreground uppercase">Chars</span>
        <span className="font-mono text-xs font-bold text-foreground">8,950</span>
      </div>
      <div className="rounded-lg border border-border/80 bg-card p-1.5 text-center shadow-sm">
        <span className="block text-[7px] text-muted-foreground uppercase">Reading</span>
        <span className="font-mono text-xs font-bold text-emerald-500">6 min</span>
      </div>
    </div>
  );
}

// 8. QR Code Generator Artwork
function QrGeneratorArtwork() {
  return (
    <div className="relative rounded-xl border border-border/80 bg-card p-2 shadow-md">
      <div className="grid grid-cols-5 gap-1 h-14 w-14 place-items-center">
        {/* Top-left corner box */}
        <div className="col-span-2 row-span-2 h-5 w-5 rounded border-2 border-primary p-0.5 flex items-center justify-center">
          <div className="h-2 w-2 rounded-sm bg-primary" />
        </div>
        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />
        {/* Top-right corner box */}
        <div className="col-span-2 row-span-2 h-5 w-5 rounded border-2 border-primary p-0.5 flex items-center justify-center">
          <div className="h-2 w-2 rounded-sm bg-primary" />
        </div>

        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />
        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />

        {/* Bottom-left corner box */}
        <div className="col-span-2 row-span-2 h-5 w-5 rounded border-2 border-primary p-0.5 flex items-center justify-center">
          <div className="h-2 w-2 rounded-sm bg-primary" />
        </div>
        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />
        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />
        <div className="h-1.5 w-1.5 rounded-sm bg-foreground/70" />
      </div>
    </div>
  );
}

// 9. Color Palette Generator Artwork
function ColorPaletteArtwork() {
  return (
    <div className="flex h-14 w-44 overflow-hidden rounded-xl border border-border shadow-md">
      <div className="flex-1 bg-[#F26A1F] flex flex-col justify-end p-1">
        <span className="text-[7px] font-mono text-white font-bold">#F26A</span>
      </div>
      <div className="flex-1 bg-[#FF9A52] flex flex-col justify-end p-1">
        <span className="text-[7px] font-mono text-white font-bold">#FF9A</span>
      </div>
      <div className="flex-1 bg-[#2563EB] flex flex-col justify-end p-1">
        <span className="text-[7px] font-mono text-white font-bold">#2563</span>
      </div>
      <div className="flex-1 bg-[#10B981] flex flex-col justify-end p-1">
        <span className="text-[7px] font-mono text-white font-bold">#10B9</span>
      </div>
      <div className="flex-1 bg-[#8B5CF6] flex flex-col justify-end p-1">
        <span className="text-[7px] font-mono text-white font-bold">#8B5C</span>
      </div>
    </div>
  );
}

// 10. Slug Generator Artwork
function SlugGeneratorArtwork() {
  return (
    <div className="w-48 space-y-1.5">
      <div className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-card/90 px-2 py-1 text-[10px] text-muted-foreground shadow-sm">
        <span className="text-muted-foreground/60">Title:</span>
        <span className="font-bangla font-medium text-foreground truncate">আমার প্রোডাক্ট</span>
      </div>
      <div className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-card px-2 py-1 text-[10px] font-mono text-primary shadow-glow">
        <span className="text-muted-foreground/60">slug:</span>
        <span className="font-bold truncate">/amar-product</span>
      </div>
    </div>
  );
}

// 11. Passport Photo Maker Artwork
function PassportPhotoArtwork() {
  return (
    <div className="relative flex items-center justify-center h-18 w-14 rounded-md border-2 border-primary/60 bg-blue-50/80 dark:bg-blue-950/40 p-1 shadow-md">
      <div className="relative flex flex-col items-center">
        <div className="h-5 w-5 rounded-full bg-slate-700 dark:bg-slate-300" />
        <div className="mt-0.5 h-6 w-9 rounded-t-full bg-slate-700 dark:bg-slate-300" />
      </div>
      <div className="pointer-events-none absolute inset-0 border border-dashed border-primary/50" />
      <span className="absolute -bottom-4 text-[7px] font-mono font-bold text-muted-foreground">
        35 × 45 mm
      </span>
    </div>
  );
}

// 12. Photo Enhancer Artwork
function PhotoEnhancerArtwork() {
  return (
    <div className="relative flex h-18 w-44 overflow-hidden rounded-xl border border-border/80 shadow-md">
      {/* Low-res side */}
      <div className="relative flex-1 bg-surface flex flex-col items-center justify-center filter blur-[1px]">
        <div className="h-9 w-9 rounded-full bg-slate-500/80" />
        <span className="mt-1 text-[7px] font-bold text-muted-foreground">Low-Res</span>
      </div>

      {/* HD side */}
      <div className="relative flex-1 bg-surface-elevated flex flex-col items-center justify-center">
        <div className="h-9 w-9 rounded-full bg-primary shadow-glow" />
        <span className="mt-1 text-[7px] font-bold text-primary">Ultra HD</span>
      </div>

      {/* Center Sparkle Badge */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-1.5 py-0.5 text-[8px] font-bold text-primary-foreground shadow-glow">
        ✦ AI
      </div>
    </div>
  );
}

function PdfEditorArtwork() {
  return (
    <div className="relative flex items-center justify-center gap-1.5">
      {/* Page 1 */}
      <div className="-rotate-3 w-14 rounded-md border border-border/80 bg-card/90 p-1.5 shadow-sm transition-transform duration-300 group-hover:-translate-x-1 group-hover:-rotate-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[6px] font-mono font-bold text-muted-foreground">#1</span>
          <div className="h-1 w-1 rounded-full bg-rose-500" />
        </div>
        <div className="space-y-1">
          <div className="h-1 w-8 rounded bg-muted-foreground/30" />
          <div className="h-1 w-6 rounded bg-muted-foreground/20" />
        </div>
      </div>

      {/* Center Image Page (Inserted) */}
      <div className="z-10 w-16 -translate-y-1 rounded-md border-2 border-primary/80 bg-primary/10 p-1.5 shadow-glow transition-transform duration-300 group-hover:scale-105">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[6px] font-mono font-bold text-primary">#2 (IMG)</span>
          <span className="text-[6px] font-bold text-primary">✦ NEW</span>
        </div>
        <div className="h-7 w-full rounded bg-primary/20 flex items-center justify-center">
          <svg className="h-3.5 w-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      {/* Page 3 */}
      <div className="rotate-3 w-14 rounded-md border border-border/80 bg-card/90 p-1.5 shadow-sm transition-transform duration-300 group-hover:translate-x-1 group-hover:rotate-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[6px] font-mono font-bold text-muted-foreground">#3</span>
          <div className="h-1 w-1 rounded-full bg-rose-500" />
        </div>
        <div className="space-y-1">
          <div className="h-1 w-7 rounded bg-muted-foreground/30" />
          <div className="h-1 w-5 rounded bg-muted-foreground/20" />
        </div>
      </div>
    </div>
  );
}

function DefaultArtwork() {
  return (
    <div className="h-10 w-10 rounded-xl bg-accent text-primary flex items-center justify-center font-bold">
      Tool
    </div>
  );
}

const ARTWORK_MAP: Record<string, ComponentType> = {
  "pdf-editor": PdfEditorArtwork,
  "invoice-generator": InvoiceArtwork,
  "pdf-tools": PdfToolsArtwork,
  "signature-pad": SignaturePadArtwork,
  "image-compressor": ImageCompressorArtwork,
  "image-converter": ImageConverterArtwork,
  "bg-remover": BgRemoverArtwork,
  "word-counter": WordCounterArtwork,
  "qr-generator": QrGeneratorArtwork,
  "color-palette": ColorPaletteArtwork,
  "slug-generator": SlugGeneratorArtwork,
  "passport-photo": PassportPhotoArtwork,
  "photo-enhancer": PhotoEnhancerArtwork,
};
