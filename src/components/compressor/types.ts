export type CompressionStatus = "compressing" | "done" | "error";

export interface CompressedItem {
  id: string;
  name: string;
  originalFile: File;
  originalUrl: string;
  originalSize: number;
  compressedBlob?: Blob;
  compressedUrl?: string;
  compressedSize?: number;
  status: CompressionStatus;
  quality: number;
}
