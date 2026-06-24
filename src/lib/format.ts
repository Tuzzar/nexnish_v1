export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function reductionPercent(original: number, compressed: number): number {
  if (original === 0) return 0;
  return Math.max(0, Math.round(((original - compressed) / original) * 100));
}
