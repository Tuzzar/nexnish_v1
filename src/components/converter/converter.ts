export type TargetFormat = "jpeg" | "png" | "webp" | "svg";

export const FORMAT_LABEL: Record<TargetFormat, string> = {
  jpeg: "JPG",
  png: "PNG",
  webp: "WEBP",
  svg: "SVG",
};

export const FORMAT_EXT: Record<TargetFormat, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
  svg: "svg",
};

export const FORMAT_MIME: Record<TargetFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  svg: "image/svg+xml",
};

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"];
export const ACCEPT_ATTR = ACCEPTED.join(",");

export function isAcceptedImage(file: File): boolean {
  if (ACCEPTED.includes(file.type)) return true;
  // Some browsers report empty type for .svg
  return /\.(jpe?g|png|webp|svg)$/i.test(file.name);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export function replaceExtension(name: string, ext: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot >= 0 ? name.slice(0, dot) : name;
  return `${base}.${ext}`;
}

export interface ConvertOptions {
  format: TargetFormat;
  quality?: number; // 0..1, applies to jpeg/webp
  background?: string; // hex, for transparent → jpeg
}

export async function convertImage(file: File, opts: ConvertOptions): Promise<Blob> {
  const { format, quality = 0.92, background = "#ffffff" } = opts;

  // SVG → SVG: passthrough
  if (format === "svg" && (file.type === "image/svg+xml" || /\.svg$/i.test(file.name))) {
    return file;
  }

  // Raster → SVG: wrap as embedded base64 image inside an <svg>
  if (format === "svg") {
    const dataUrl = await blobToDataURL(file);
    const img = await loadImage(dataUrl);
    const svg =
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<svg xmlns="http://www.w3.org/2000/svg" width="${img.naturalWidth}" height="${img.naturalHeight}" viewBox="0 0 ${img.naturalWidth} ${img.naturalHeight}">` +
      `<image href="${dataUrl}" width="${img.naturalWidth}" height="${img.naturalHeight}"/>` +
      `</svg>`;
    return new Blob([svg], { type: "image/svg+xml" });
  }

  // Anything → raster (jpeg/png/webp): draw to canvas
  const srcUrl =
    file.type === "image/svg+xml" || /\.svg$/i.test(file.name)
      ? URL.createObjectURL(file)
      : await blobToDataURL(file);

  try {
    const img = await loadImage(srcUrl);
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    if (format === "jpeg") {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Conversion failed"))),
        FORMAT_MIME[format],
        format === "png" ? undefined : quality,
      );
    });
  } finally {
    if (srcUrl.startsWith("blob:")) URL.revokeObjectURL(srcUrl);
  }
}
