import {
  Cpu,
  TrendingUp,
  Megaphone,
  Bot,
  GraduationCap,
  Star,
  Briefcase,
  Truck,
  Wallet,
  ImageDown,
  type LucideIcon,
} from "lucide-react";

export const BLOG_ICON_MAP: Record<string, LucideIcon> = {
  cpu: Cpu,
  "trending-up": TrendingUp,
  megaphone: Megaphone,
  bot: Bot,
  "graduation-cap": GraduationCap,
  star: Star,
  briefcase: Briefcase,
  truck: Truck,
  wallet: Wallet,
  "image-down": ImageDown,
};


export const BLOG_ICON_KEYS = Object.keys(BLOG_ICON_MAP);

export function getBlogIcon(key: string): LucideIcon {
  return BLOG_ICON_MAP[key] ?? Star;
}
