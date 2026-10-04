import type { ComponentType } from "react";

export function ToolArtwork({ slug, className = "" }: { slug: string; className?: string }) {
  const ArtworkComponent = ARTWORK_MAP[slug] || DefaultArtwork;
  return (
    <div className={`relative overflow-hidden rounded-xl border border-border/70 bg-gradient-to-br from-surface/80 to-surface-elevated/40 p-4 transition-all group-hover:border-primary/40 group-hover:shadow-glow ${className}`}>
      <ArtworkComponent />
    </div>
  );
}

// 1. Invoice Generator Artwork
function InvoiceArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      {/* Background ambient glow */}
      <div className="absolute h-20 w-32 rounded-full bg-orange-500/15 blur-xl" />

      {/* Invoice Sheet */}
      <div className="relative w-44 rounded-lg border border-border/80 bg-card/90 p-2.5 shadow-md backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
        <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-orange-500" />
            <span className="text-[9px] font-black uppercase tracking-wider text-orange-500">INVOICE</span>
          </div>
          <span className="rounded bg-emerald-500/15 px-1 py-0.2 text-[8px] font-bold text-emerald-500">PAID</span>
        </div>
        <div className="mt-2 space-y-1">
          <div className="flex justify-between text-[8px] text-muted-foreground">
            <div className="h-1.5 w-16 rounded bg-muted" />
            <span className="font-mono text-foreground font-semibold">৳ 35,000</span>
          </div>
          <div className="flex justify-between text-[8px] text-muted-foreground">
            <div className="h-1.5 w-10 rounded bg-muted" />
            <span className="font-mono text-foreground font-semibold">৳ 12,000</span>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-1 text-[9px] font-bold">
          <span className="text-muted-foreground text-[8px]">Total</span>
          <span className="font-mono text-orange-500">৳ 47,000</span>
        </div>
      </div>
    </div>
  );
}

// 2. PDF Merger & Splitter Artwork
function PdfToolsArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-red-500/15 blur-xl" />

      {/* Doc 1 */}
      <div className="absolute -left-1 -rotate-6 w-20 rounded-md border border-border/80 bg-card p-2 shadow-sm transition-transform duration-300 group-hover:-translate-x-2 group-hover:-rotate-12">
        <div className="h-1.5 w-6 rounded bg-red-500/80 mb-1" />
        <div className="space-y-1">
          <div className="h-1 w-12 rounded bg-muted" />
          <div className="h-1 w-8 rounded bg-muted" />
        </div>
        <span className="mt-2 block text-[7px] font-mono text-muted-foreground">Part 1.pdf</span>
      </div>

      {/* Merge Arrow Circle */}
      <div className="relative z-10 grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform duration-300 group-hover:scale-110">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
      </div>

      {/* Doc 2 */}
      <div className="absolute -right-1 rotate-6 w-20 rounded-md border border-border/80 bg-card p-2 shadow-sm transition-transform duration-300 group-hover:translate-x-2 group-hover:rotate-12">
        <div className="h-1.5 w-6 rounded bg-red-500/80 mb-1" />
        <div className="space-y-1">
          <div className="h-1 w-12 rounded bg-muted" />
          <div className="h-1 w-8 rounded bg-muted" />
        </div>
        <span className="mt-2 block text-[7px] font-mono text-muted-foreground">Part 2.pdf</span>
      </div>
    </div>
  );
}

// 3. Digital Signature Pad Artwork
function SignaturePadArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-primary/20 blur-xl" />

      <div className="relative w-52 rounded-xl border border-border/80 bg-card/90 p-3 shadow-md backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
        <div className="flex items-center justify-between pb-1 border-b border-dashed border-border/70 text-[8px] text-muted-foreground">
          <span>Sign Here</span>
          <span className="text-emerald-500 font-bold">100% Vector</span>
        </div>

        {/* Signature SVG Wave */}
        <div className="relative h-12 flex items-center justify-center">
          <svg className="h-10 w-full" viewBox="0 0 160 40" fill="none">
            <path
              d="M 10 28 Q 25 8 40 24 T 70 12 T 95 28 Q 115 5 130 22 T 150 18"
              stroke="#f26a1f"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="drop-shadow-[0_2px_8px_rgba(242,106,31,0.5)] transition-all duration-300 group-hover:stroke-primary"
            />
          </svg>
          {/* Stylus Pen Tip */}
          <div className="absolute right-3 top-2 h-3.5 w-1 rounded-full bg-amber-400 rotate-45 shadow-sm" />
        </div>
      </div>
    </div>
  );
}

// 4. Image Compressor Artwork
function ImageCompressorArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center gap-3">
      <div className="absolute h-20 w-32 rounded-full bg-orange-500/15 blur-xl" />

      {/* Before Pill */}
      <div className="flex flex-col items-center rounded-lg border border-border/70 bg-card/80 px-2.5 py-1.5 shadow-sm">
        <span className="text-[8px] uppercase tracking-wider text-muted-foreground">Before</span>
        <span className="font-mono text-xs font-bold text-rose-500">5.4 MB</span>
      </div>

      {/* Compression Arrow */}
      <div className="flex flex-col items-center">
        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[8px] font-bold text-emerald-500">
          -88%
        </span>
        <svg className="h-5 w-5 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>

      {/* After Pill */}
      <div className="flex flex-col items-center rounded-lg border border-primary/40 bg-card px-2.5 py-1.5 shadow-glow">
        <span className="text-[8px] uppercase tracking-wider text-emerald-500 font-bold">After</span>
        <span className="font-mono text-xs font-bold text-foreground">640 KB</span>
      </div>
    </div>
  );
}

// 5. Image Format Converter Artwork
function ImageConverterArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-blue-500/15 blur-xl" />

      <div className="flex items-center gap-2">
        <div className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-blue-500 shadow-sm transition-transform duration-300 group-hover:-translate-x-1">
          JPG
        </div>
        <div className="grid h-6 w-6 place-items-center rounded-full bg-primary/20 text-primary">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </div>
        <div className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-emerald-500 shadow-sm">
          PNG
        </div>
        <div className="grid h-6 w-6 place-items-center rounded-full bg-primary/20 text-primary">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </div>
        <div className="rounded-md border border-primary/50 bg-card px-2.5 py-1 text-[11px] font-bold text-orange-500 shadow-glow transition-transform duration-300 group-hover:translate-x-1">
          WebP
        </div>
      </div>
    </div>
  );
}

// 6. Background Remover Artwork
function BgRemoverArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-purple-500/15 blur-xl" />

      <div className="relative flex h-20 w-44 overflow-hidden rounded-xl border border-border shadow-md">
        {/* Left side: Solid colored background with subject */}
        <div className="relative flex-1 bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
          <div className="h-12 w-10 rounded-full bg-white/90 shadow-sm" />
          <span className="absolute bottom-1 text-[8px] font-bold text-white/90">Original</span>
        </div>

        {/* Center Split Divider with Scissors icon */}
        <div className="relative z-10 w-0.5 bg-white shadow-glow">
          <div className="absolute -left-2.5 top-1/2 -translate-y-1/2 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm">
            ✂️
          </div>
        </div>

        {/* Right side: Transparent checkerboard with subject */}
        <div
          className="relative flex-1 flex items-center justify-center"
          style={{
            backgroundImage: "radial-gradient(#9ca3af 1px, transparent 1px)",
            backgroundSize: "6px 6px",
          }}
        >
          <div className="h-12 w-10 rounded-full bg-white/90 shadow-glow" />
          <span className="absolute bottom-1 text-[8px] font-bold text-primary">Cutout</span>
        </div>
      </div>
    </div>
  );
}

// 7. Word & Character Counter Artwork
function WordCounterArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-amber-500/15 blur-xl" />

      <div className="grid grid-cols-3 gap-2 w-52">
        <div className="rounded-lg border border-border/80 bg-card p-2 text-center shadow-sm">
          <span className="block text-[8px] text-muted-foreground uppercase">Words</span>
          <span className="font-mono text-sm font-bold text-orange-500">1,420</span>
        </div>
        <div className="rounded-lg border border-border/80 bg-card p-2 text-center shadow-sm">
          <span className="block text-[8px] text-muted-foreground uppercase">Chars</span>
          <span className="font-mono text-sm font-bold text-foreground">8,950</span>
        </div>
        <div className="rounded-lg border border-border/80 bg-card p-2 text-center shadow-sm">
          <span className="block text-[8px] text-muted-foreground uppercase">Read</span>
          <span className="font-mono text-sm font-bold text-emerald-500">6m</span>
        </div>
      </div>
    </div>
  );
}

// 8. QR Code Generator Artwork
function QrGeneratorArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-28 rounded-full bg-primary/20 blur-xl" />

      <div className="relative rounded-xl border border-border bg-card p-2.5 shadow-md transition-transform duration-300 group-hover:scale-105">
        <div className="grid grid-cols-5 gap-1 h-16 w-16 place-items-center">
          {/* Top-left corner box */}
          <div className="col-span-2 row-span-2 h-6 w-6 rounded border-2 border-primary p-0.5 flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-sm bg-primary" />
          </div>
          <div className="h-2 w-2 rounded-sm bg-foreground/70" />
          {/* Top-right corner box */}
          <div className="col-span-2 row-span-2 h-6 w-6 rounded border-2 border-primary p-0.5 flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-sm bg-primary" />
          </div>

          <div className="h-2 w-2 rounded-sm bg-foreground/70" />
          <div className="h-2 w-2 rounded-sm bg-foreground/70" />

          {/* Bottom-left corner box */}
          <div className="col-span-2 row-span-2 h-6 w-6 rounded border-2 border-primary p-0.5 flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-sm bg-primary" />
          </div>
          <div className="h-2 w-2 rounded-sm bg-foreground/70" />
          <div className="h-2 w-2 rounded-sm bg-foreground/70" />
          <div className="h-2 w-2 rounded-sm bg-foreground/70" />
        </div>
      </div>
    </div>
  );
}

// 9. Color Palette Generator Artwork
function ColorPaletteArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-pink-500/15 blur-xl" />

      <div className="flex h-16 w-48 overflow-hidden rounded-xl border border-border shadow-md transition-transform duration-300 group-hover:scale-105">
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
    </div>
  );
}

// 10. Slug Generator Artwork
function SlugGeneratorArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-teal-500/15 blur-xl" />

      <div className="w-52 space-y-1.5">
        <div className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-card/90 px-2.5 py-1.5 text-[10px] text-muted-foreground shadow-sm">
          <span className="text-gray-400">Title:</span>
          <span className="font-bangla font-medium text-foreground truncate">আমার নতুন প্রোডাক্ট</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-card px-2.5 py-1.5 text-[10px] font-mono text-primary shadow-glow">
          <span className="text-muted-foreground">slug:</span>
          <span className="font-bold truncate">/amar-notun-product</span>
        </div>
      </div>
    </div>
  );
}

// 11. Passport Photo Maker Artwork
function PassportPhotoArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-blue-500/15 blur-xl" />

      <div className="relative flex items-center justify-center h-20 w-16 rounded-md border-2 border-primary/60 bg-blue-50 p-1 shadow-md transition-transform duration-300 group-hover:scale-105">
        {/* Silhouette Portrait */}
        <div className="relative flex flex-col items-center">
          <div className="h-6 w-6 rounded-full bg-slate-700" />
          <div className="mt-1 h-7 w-10 rounded-t-full bg-slate-700" />
        </div>
        {/* Biometric Crop Guide lines */}
        <div className="pointer-events-none absolute inset-0 border border-dashed border-primary/50" />
        <span className="absolute -bottom-4 text-[7px] font-mono font-bold text-muted-foreground">
          35 × 45 mm
        </span>
      </div>
    </div>
  );
}

// 12. Photo Enhancer Artwork
function PhotoEnhancerArtwork() {
  return (
    <div className="relative flex h-28 w-full items-center justify-center">
      <div className="absolute h-20 w-32 rounded-full bg-amber-500/15 blur-xl" />

      <div className="relative flex h-20 w-44 overflow-hidden rounded-xl border border-border shadow-md">
        {/* Low-res side */}
        <div className="relative flex-1 bg-surface flex flex-col items-center justify-center filter blur-[1px]">
          <div className="h-10 w-10 rounded-full bg-slate-500/80" />
          <span className="mt-1 text-[7px] font-bold text-muted-foreground">Low-Res</span>
        </div>

        {/* HD side */}
        <div className="relative flex-1 bg-surface-elevated flex flex-col items-center justify-center">
          <div className="h-10 w-10 rounded-full bg-primary shadow-glow" />
          <span className="mt-1 text-[7px] font-bold text-primary">Ultra HD 4K</span>
        </div>

        {/* Center Sparkle Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-1.5 py-0.5 text-[8px] font-bold text-primary-foreground shadow-glow">
          ✦ AI
        </div>
      </div>
    </div>
  );
}

function DefaultArtwork() {
  return (
    <div className="flex h-28 w-full items-center justify-center">
      <div className="h-12 w-12 rounded-xl bg-accent text-primary flex items-center justify-center font-bold">
        Tool
      </div>
    </div>
  );
}

const ARTWORK_MAP: Record<string, ComponentType> = {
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
