import { Type, KeyRound, QrCode, Palette, ImageDown, Link as LinkIcon, type LucideIcon } from "lucide-react";

export type Tool = {
  slug: string;
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const TOOLS: Tool[] = [
  {
    slug: "word-counter",
    to: "/tools/word-counter",
    title: "Word & Character Counter",
    description: "Count words, characters, sentences and reading time in any text.",
    icon: Type,
  },
  {
    slug: "password-generator",
    to: "/tools/password-generator",
    title: "Password Generator",
    description: "Generate secure, customizable passwords instantly.",
    icon: KeyRound,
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
    slug: "image-compressor",
    to: "/tools/image-compressor",
    title: "Image Compressor",
    description: "Compress images right in your browser — no upload required.",
    icon: ImageDown,
  },
  {
    slug: "slug-generator",
    to: "/tools/slug-generator",
    title: "Slug Generator",
    description: "Convert titles into clean URL slugs (supports Bangla).",
    icon: LinkIcon,
  },
];
