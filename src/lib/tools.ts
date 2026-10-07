import {
  Type,
  Repeat,
  QrCode,
  Palette,
  ImageDown,
  Link as LinkIcon,
  Scissors,
  Camera,
  Focus,
  FileSpreadsheet,
  Files,
  PenTool,
  FileEdit,
  type LucideIcon,
} from "lucide-react";

export type Tool = {
  slug: string;
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const TOOLS: Tool[] = [
  {
    slug: "pdf-editor",
    to: "/tools/pdf-editor",
    title: "Visual PDF Page Editor",
    description: "View all pages, remove, reorder, rotate & insert PNG/JPG images at any position. 100% in browser with zero server load.",
    icon: FileEdit,
  },
  {
    slug: "invoice-generator",
    to: "/tools/invoice-generator",
    title: "Invoice Generator (PDF)",
    description: "Generate clean, customizable PDF invoices for clients and freelancers in seconds.",
    icon: FileSpreadsheet,
  },
  {
    slug: "pdf-tools",
    to: "/tools/pdf-tools",
    title: "PDF Merger & Splitter",
    description: "Combine multiple PDF documents or extract selected page ranges completely offline.",
    icon: Files,
  },
  {
    slug: "signature-pad",
    to: "/tools/signature-pad",
    title: "Digital Signature Pad",
    description: "Draw and download crisp transparent digital signatures for contracts and documents.",
    icon: PenTool,
  },
  {
    slug: "image-compressor",
    to: "/tools/image-compressor",
    title: "Image Compressor",
    description: "Compress images right in your browser — no upload required.",
    icon: ImageDown,
  },
  {
    slug: "image-converter",
    to: "/tools/image-converter",
    title: "Image Format Converter",
    description: "Convert images between JPG, PNG, WebP and SVG — all in your browser.",
    icon: Repeat,
  },
  {
    slug: "bg-remover",
    to: "/tools/bg-remover",
    title: "Background Remover",
    description: "Remove image backgrounds instantly in your browser — no signup.",
    icon: Scissors,
  },
  {
    slug: "word-counter",
    to: "/tools/word-counter",
    title: "Word & Character Counter",
    description: "Count words, characters, sentences and reading time in any text.",
    icon: Type,
  },
  {
    slug: "qr-generator",
    to: "/tools/qr-generator",
    title: "QR Code Generator",
    description: "Turn any text or link into a downloadable QR code.",
    icon: QrCode,
  },
  {
    slug: "color-palette",
    to: "/tools/color-palette",
    title: "Color Palette Generator",
    description: "Generate beautiful color palettes for your next design.",
    icon: Palette,
  },
  {
    slug: "slug-generator",
    to: "/tools/slug-generator",
    title: "Slug Generator",
    description: "Convert titles into clean URL slugs (supports Bangla).",
    icon: LinkIcon,
  },
  {
    slug: "passport-photo",
    to: "/tools/passport-photo",
    title: "Passport Photo Maker",
    description: "Create standard passport & visa photos with auto AI background removal & custom colors.",
    icon: Camera,
  },
  {
    slug: "photo-enhancer",
    to: "/tools/photo-enhancer",
    title: "Photo Enhancer",
    description: "Enhance photo quality, unblur, remove noise & upscale to HD without altering original faces.",
    icon: Focus,
  },
];

