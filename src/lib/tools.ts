import { Type, Repeat, QrCode, Palette, ImageDown, Link as LinkIcon, Scissors, ShieldCheck, Camera, Sparkles, type LucideIcon } from "lucide-react";

export type Tool = {
  slug: string;
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const TOOLS: Tool[] = [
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
    slug: "courier-check",
    to: "/tools/courier-check",
    title: "Courier Fraud Check (BD)",
    description: "Check any BD phone number's parcel history across Pathao, Steadfast, RedX & more.",
    icon: ShieldCheck,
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
    icon: Sparkles,
  },
];

