/**
 * Centralized registry of product cover images.
 * Studio 3D photorealistic mockups with dark-mode aesthetic.
 */

export const PRODUCT_COVERS: Record<string, string> = {
  "startup-pitch-deck-kit": "/assets/products/startup-pitch-deck-kit.jpg",
  "100-ai-prompt-library": "/assets/products/100-ai-prompt-library.jpg",
  "brand-identity-pack": "/assets/products/brand-identity-pack.jpg",
  "react-boilerplate-pro": "/assets/products/react-boilerplate-pro.jpg",
  "freelancer-handbook": "/assets/products/freelancer-handbook.jpg",
  "midjourney-prompt-pack": "/assets/products/midjourney-prompt-pack.jpg",
  "notion-business-os": "/assets/products/notion-business-os.jpg",
  "ai-chatbot-starter": "/assets/products/ai-chatbot-starter.jpg",
};

export const DEFAULT_PRODUCT_COVER = "/assets/products/startup-pitch-deck-kit.jpg";

export function getProductCover(slug: string): string {
  return PRODUCT_COVERS[slug] ?? DEFAULT_PRODUCT_COVER;
}
