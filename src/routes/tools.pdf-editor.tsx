import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  ZoomIn,
  Plus,
  Download,
  Copy,
  CheckSquare,
  Square,
  Eye,
  Shield,
  Image as ImageIcon,
  FilePlus,
  X,
  Layers,
  Loader2,
  MoveHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Search,
  ChevronDown,
  FileDown,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { celebrate } from "@/lib/celebrate";
import { toast } from "sonner";
import { PDFDocument, degrees } from "pdf-lib";
import JSZip from "jszip";

export const Route = createFileRoute("/tools/pdf-editor")({
  head: () => ({
    meta: [
      { title: "Visual PDF Page Editor — NexNish" },
      {
        name: "description",
        content:
          "Visual, in-browser PDF page editor. View all pages, remove, reorder, rotate, and export selected pages as PDF, PNG, or JPG. 100% private with zero server load.",
      },
      { property: "og:title", content: "Visual PDF Page Editor — NexNish" },
      {
        property: "og:description",
        content:
          "Manage PDF pages visually directly in your browser. Download full or selected pages as PDF, PNG, or JPG with complete privacy.",
      },
    ],
  }),
  component: PdfEditorPage,
});

type PageSource =
  | {
      type: "pdf-page";
      docIndex: number;
      originalPageIndex: number;
    }
  | {
      type: "image";
      imageBlob: Blob;
      dataUrl: string;
      originalWidth: number;
      originalHeight: number;
      fileName: string;
    }
  | {
      type: "blank";
    };

type EditorPageItem = {
  id: string;
  source: PageSource;
  thumbnailUrl: string;
  rotation: number; // 0, 90, 180, 270
  selected: boolean;
};

type SourceDoc = {
  id: number;
  name: string;
  buffer: ArrayBuffer;
  pageCount: number;
};

// Generates fallback thumbnail if rendering takes time or fails
function generateFallbackThumb(pageNumber: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 240, 340);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, 228, 328);

  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(25, 30, 80, 8);
  ctx.fillStyle = "#f1f5f9";
  for (let y = 55; y < 270; y += 16) {
    ctx.fillRect(25, y, 190, 6);
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`Page ${pageNumber}`, 120, 300);

  return canvas.toDataURL("image/jpeg", 0.7);
}

// Download helper
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PdfEditorPage() {
  const [sourceDocs, setSourceDocs] = useState<SourceDoc[]>([]);
  const [pages, setPages] = useState<EditorPageItem[]>([]);
  const [primaryFileName, setPrimaryFileName] = useState<string>("document");
  const [fileSize, setFileSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [renderProgress, setRenderProgress] = useState<{ current: number; total: number } | null>(null);

  // Cached PDF.js document proxies (loaded once per file)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfDocProxiesRef = useRef<Map<number, any>>(new Map());
  const cancelRenderRef = useRef<boolean>(false);

  // Download Split Dropdown Menu
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement | null>(null);

  // Card-level download menu popup index
  const [cardDownloadMenuIndex, setCardDownloadMenuIndex] = useState<number | null>(null);

  // Drag and drop page reordering state
  const [draggedPageIndex, setDraggedPageIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Zoom / Fullscreen Preview Modal
  const [previewPageIndex, setPreviewPageIndex] = useState<number | null>(null);
  const [highResPreviewUrl, setHighResPreviewUrl] = useState<string | null>(null);
  const [isHighResLoading, setIsHighResLoading] = useState(false);

  // Thumbnail Size
  const [thumbnailSize, setThumbnailSize] = useState<"sm" | "md" | "lg">("md");

  // Insert Image Modal State
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [insertTargetIndex, setInsertTargetIndex] = useState<number>(0);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [pendingImagePreview, setPendingImagePreview] = useState<string | null>(null);
  const [imageInsertPosition, setImageInsertPosition] = useState<"specific" | "start" | "end">("specific");

  // Move-to page modal
  const [movingPageIndex, setMovingPageIndex] = useState<number | null>(null);
  const [targetMovePageNumber, setTargetMovePageNumber] = useState<number>(1);

  // Jump to page search input
  const [jumpPageNumber, setJumpPageNumber] = useState<string>("");

  // File Inputs
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const appendPdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
        setIsDownloadMenuOpen(false);
      }
      setCardDownloadMenuIndex(null);
    }
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  // Format File Size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Cleanup proxies on unmount
  useEffect(() => {
    return () => {
      cancelRenderRef.current = true;
      pdfDocProxiesRef.current.forEach((proxy) => {
        try {
          proxy.destroy?.();
        } catch {
          // ignore
        }
      });
      pdfDocProxiesRef.current.clear();
    };
  }, []);

  // Update High-Res Zoom Preview when previewPageIndex changes
  useEffect(() => {
    if (previewPageIndex === null || !pages[previewPageIndex]) {
      setHighResPreviewUrl(null);
      return;
    }

    const currPage = pages[previewPageIndex];
    if (currPage.source.type === "pdf-page") {
      const proxy = pdfDocProxiesRef.current.get(currPage.source.docIndex);
      if (proxy) {
        setIsHighResLoading(true);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        proxy.getPage(currPage.source.originalPageIndex + 1).then(async (page: any) => {
          try {
            const viewport = page.getViewport({ scale: 1.25 });
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const ctx = canvas.getContext("2d");
            if (ctx) {
              await page.render({ canvasContext: ctx, viewport }).promise;
              setHighResPreviewUrl(canvas.toDataURL("image/jpeg", 0.9));
            }
            page.cleanup();
          } catch (err) {
            console.error("High res render error:", err);
            setHighResPreviewUrl(currPage.thumbnailUrl);
          } finally {
            setIsHighResLoading(false);
          }
        }).catch(() => {
          setIsHighResLoading(false);
          setHighResPreviewUrl(currPage.thumbnailUrl);
        });
      } else {
        setHighResPreviewUrl(currPage.thumbnailUrl);
      }
    } else {
      setHighResPreviewUrl(currPage.thumbnailUrl);
    }
  }, [previewPageIndex, pages]);

  // Render a single page item into a crisp high-res Blob (PNG or JPEG)
  const renderPageToImageBlob = async (
    item: EditorPageItem,
    format: "png" | "jpeg",
    quality = 0.95,
    scale = 2.0
  ): Promise<Blob> => {
    if (item.source.type === "pdf-page") {
      const proxy = pdfDocProxiesRef.current.get(item.source.docIndex);
      if (!proxy) throw new Error("Document proxy unavailable");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const page = await proxy.getPage(item.source.originalPageIndex + 1);
      const viewport = page.getViewport({ scale, rotation: item.rotation });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");
      await page.render({ canvasContext: ctx, viewport }).promise;
      page.cleanup();
      return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Blob failed"))),
          format === "png" ? "image/png" : "image/jpeg",
          quality
        );
      });
    } else if (item.source.type === "image") {
      return new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const angle = ((item.rotation % 360) + 360) % 360;
          if (angle === 90 || angle === 270) {
            canvas.width = img.naturalHeight;
            canvas.height = img.naturalWidth;
          } else {
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
          }
          const ctx = canvas.getContext("2d");
          if (!ctx) return reject(new Error("Canvas context failed"));
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate((angle * Math.PI) / 180);
          ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Blob failed"))),
            format === "png" ? "image/png" : "image/jpeg",
            quality
          );
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = item.source.dataUrl;
      });
    } else {
      // Blank page
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1600;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Blob failed"))),
          format === "png" ? "image/png" : "image/jpeg",
          quality
        );
      });
    }
  };

  // Convert image to clean JPEG DataUrl and Blob for canvas thumbnail & PDF embedding
  const processImageFile = async (
    file: File
  ): Promise<{ dataUrl: string; blob: Blob; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context unavailable"));
            return;
          }
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({
                  dataUrl,
                  blob,
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                });
              } else {
                reject(new Error("Blob conversion failed"));
              }
            },
            "image/jpeg",
            0.9
          );
        };
        img.onerror = () => reject(new Error("Could not load image"));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("File read error"));
      reader.readAsDataURL(file);
    });
  };

  // Handle Initial PDF Upload
  const handlePdfUpload = async (file: File) => {
    if (!file || (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      toast.error("Please upload a valid PDF document.");
      return;
    }

    cancelRenderRef.current = true;
    await new Promise((r) => setTimeout(r, 30));
    cancelRenderRef.current = false;

    setIsProcessing(true);
    setRenderProgress({ current: 0, total: 0 });

    try {
      const rawBuffer = await file.arrayBuffer();
      const pdfLibBuffer = rawBuffer.slice(0);
      const pdfDoc = await PDFDocument.load(pdfLibBuffer, { ignoreEncryption: true });
      const count = pdfDoc.getPageCount();

      if (count === 0) {
        toast.error("The selected PDF has no pages.");
        setIsProcessing(false);
        return;
      }

      const docIndex = 0;
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      setPrimaryFileName(cleanName);
      setFileSize(file.size);

      setSourceDocs([
        {
          id: docIndex,
          name: file.name,
          buffer: pdfLibBuffer,
          pageCount: count,
        },
      ]);

      const initialPages: EditorPageItem[] = Array.from({ length: count }, (_, i) => ({
        id: `page-${docIndex}-${i}-${Date.now()}-${Math.random()}`,
        source: {
          type: "pdf-page",
          docIndex,
          originalPageIndex: i,
        },
        thumbnailUrl: "",
        rotation: 0,
        selected: false,
      }));

      setPages(initialPages);
      setIsProcessing(false);

      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://unpkg.com/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

      const pdfjsBytes = new Uint8Array(rawBuffer.slice(0));
      const loadingTask = pdfjsLib.getDocument({
        data: pdfjsBytes,
        cMapUrl: "https://unpkg.com/pdfjs-dist@4.10.38/cmaps/",
        cMapPacked: true,
      });

      const pdfProxy = await loadingTask.promise;
      pdfDocProxiesRef.current.set(docIndex, pdfProxy);

      toast.success(`Loaded "${file.name}" (${count} pages). Generating thumbnails...`);
      setRenderProgress({ current: 0, total: count });

      for (let i = 0; i < count; i++) {
        if (cancelRenderRef.current) break;

        try {
          const page = await pdfProxy.getPage(i + 1);
          const viewport = page.getViewport({ scale: 0.35 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");

          if (ctx) {
            await page.render({ canvasContext: ctx, viewport }).promise;
            const thumbUrl = canvas.toDataURL("image/jpeg", 0.75);

            setPages((prev) => {
              const copy = [...prev];
              const target = copy.find(
                (p) =>
                  p.source.type === "pdf-page" &&
                  p.source.docIndex === docIndex &&
                  p.source.originalPageIndex === i
              );
              if (target) {
                target.thumbnailUrl = thumbUrl;
                return [...copy];
              }
              return prev;
            });
          }
          page.cleanup();
        } catch (pageErr) {
          console.warn(`Could not render thumbnail for page ${i + 1}:`, pageErr);
          setPages((prev) => {
            const copy = [...prev];
            const target = copy.find(
              (p) =>
                p.source.type === "pdf-page" &&
                p.source.docIndex === docIndex &&
                p.source.originalPageIndex === i
            );
            if (target) {
              target.thumbnailUrl = generateFallbackThumb(i + 1);
              return [...copy];
            }
            return prev;
          });
        }

        setRenderProgress({ current: i + 1, total: count });

        if (i % 2 === 0) {
          await new Promise((r) => setTimeout(r, 5));
        }
      }

      setRenderProgress(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load PDF. It might be password-protected or corrupted.");
      setIsProcessing(false);
      setRenderProgress(null);
    }
  };

  // Handle Appending Another PDF
  const handleAppendPdf = async (file: File) => {
    if (!file || (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      toast.error("Please upload a valid PDF file to append.");
      return;
    }

    setIsProcessing(true);

    try {
      const rawBuffer = await file.arrayBuffer();
      const pdfLibBuffer = rawBuffer.slice(0);
      const pdfDoc = await PDFDocument.load(pdfLibBuffer, { ignoreEncryption: true });
      const count = pdfDoc.getPageCount();

      const newDocIndex = sourceDocs.length;
      const newSourceDoc: SourceDoc = {
        id: newDocIndex,
        name: file.name,
        buffer: pdfLibBuffer,
        pageCount: count,
      };

      setSourceDocs((prev) => [...prev, newSourceDoc]);

      const newPageItems: EditorPageItem[] = Array.from({ length: count }, (_, i) => ({
        id: `page-${newDocIndex}-${i}-${Date.now()}-${Math.random()}`,
        source: {
          type: "pdf-page",
          docIndex: newDocIndex,
          originalPageIndex: i,
        },
        thumbnailUrl: "",
        rotation: 0,
        selected: false,
      }));

      setPages((prev) => [...prev, ...newPageItems]);
      setIsProcessing(false);

      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://unpkg.com/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

      const pdfjsBytes = new Uint8Array(rawBuffer.slice(0));
      const loadingTask = pdfjsLib.getDocument({
        data: pdfjsBytes,
        cMapUrl: "https://unpkg.com/pdfjs-dist@4.10.38/cmaps/",
        cMapPacked: true,
      });

      const pdfProxy = await loadingTask.promise;
      pdfDocProxiesRef.current.set(newDocIndex, pdfProxy);

      toast.success(`Appended ${count} pages from "${file.name}".`);

      for (let i = 0; i < count; i++) {
        if (cancelRenderRef.current) break;
        try {
          const page = await pdfProxy.getPage(i + 1);
          const viewport = page.getViewport({ scale: 0.35 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");

          if (ctx) {
            await page.render({ canvasContext: ctx, viewport }).promise;
            const thumbUrl = canvas.toDataURL("image/jpeg", 0.75);

            setPages((prev) => {
              const copy = [...prev];
              const target = copy.find(
                (p) =>
                  p.source.type === "pdf-page" &&
                  p.source.docIndex === newDocIndex &&
                  p.source.originalPageIndex === i
              );
              if (target) {
                target.thumbnailUrl = thumbUrl;
                return [...copy];
              }
              return prev;
            });
          }
          page.cleanup();
        } catch (pageErr) {
          console.warn(`Could not render thumbnail for appended page ${i + 1}:`, pageErr);
          setPages((prev) => {
            const copy = [...prev];
            const target = copy.find(
              (p) =>
                p.source.type === "pdf-page" &&
                p.source.docIndex === newDocIndex &&
                p.source.originalPageIndex === i
            );
            if (target) {
              target.thumbnailUrl = generateFallbackThumb(i + 1);
              return [...copy];
            }
            return prev;
          });
        }

        if (i % 2 === 0) {
          await new Promise((r) => setTimeout(r, 5));
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to append PDF.");
      setIsProcessing(false);
    }
  };

  // Open Image Insertion Modal
  const openInsertImageModal = (targetIndex: number) => {
    setInsertTargetIndex(targetIndex);
    setImageInsertPosition("specific");
    setPendingImageFile(null);
    setPendingImagePreview(null);
    setIsImageModalOpen(true);
  };

  // Handle Image File Selected
  const handleImageFileSelect = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, JPEG, WebP).");
      return;
    }

    try {
      const { dataUrl } = await processImageFile(file);
      setPendingImageFile(file);
      setPendingImagePreview(dataUrl);
    } catch (err) {
      console.error(err);
      toast.error("Could not read image file.");
    }
  };

  // Confirm Image Insertion into PDF
  const handleConfirmImageInsert = async () => {
    if (!pendingImageFile || !pendingImagePreview) {
      toast.error("Please pick an image first.");
      return;
    }

    setIsProcessing(true);

    try {
      const processed = await processImageFile(pendingImageFile);

      const newPageItem: EditorPageItem = {
        id: `image-${Date.now()}-${Math.random()}`,
        source: {
          type: "image",
          imageBlob: processed.blob,
          dataUrl: processed.dataUrl,
          originalWidth: processed.width,
          originalHeight: processed.height,
          fileName: pendingImageFile.name,
        },
        thumbnailUrl: processed.dataUrl,
        rotation: 0,
        selected: false,
      };

      let insertIdx = insertTargetIndex;
      if (imageInsertPosition === "start") {
        insertIdx = 0;
      } else if (imageInsertPosition === "end") {
        insertIdx = pages.length;
      }

      setPages((prev) => {
        const updated = [...prev];
        updated.splice(insertIdx, 0, newPageItem);
        return updated;
      });

      toast.success(`Image "${pendingImageFile.name}" converted and inserted at Page ${insertIdx + 1}!`);
      setIsImageModalOpen(false);
      setPendingImageFile(null);
      setPendingImagePreview(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to insert image.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Add Blank Page
  const handleAddBlankPage = (indexToInsert: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 340;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 240, 340);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, 220, 320);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Blank Page", 120, 170);
    }
    const blankThumb = canvas.toDataURL("image/jpeg", 0.9);

    const blankPageItem: EditorPageItem = {
      id: `blank-${Date.now()}-${Math.random()}`,
      source: { type: "blank" },
      thumbnailUrl: blankThumb,
      rotation: 0,
      selected: false,
    };

    setPages((prev) => {
      const updated = [...prev];
      updated.splice(indexToInsert, 0, blankPageItem);
      return updated;
    });

    toast.success(`Blank page inserted at Page ${indexToInsert + 1}.`);
  };

  // Delete Single Page
  const handleDeletePage = (index: number) => {
    if (pages.length <= 1) {
      toast.error("The document must contain at least one page.");
      return;
    }
    setPages((prev) => prev.filter((_, i) => i !== index));
    toast.success(`Page ${index + 1} deleted.`);
  };

  // Delete Selected Pages
  const handleDeleteSelected = () => {
    const selectedCount = pages.filter((p) => p.selected).length;
    if (selectedCount === 0) {
      toast.error("No pages selected to delete.");
      return;
    }
    if (selectedCount === pages.length) {
      toast.error("Cannot delete all pages. At least one page must remain.");
      return;
    }
    setPages((prev) => prev.filter((p) => !p.selected));
    toast.success(`Deleted ${selectedCount} selected page${selectedCount > 1 ? "s" : ""}.`);
  };

  // Rotate Page (+90 deg)
  const handleRotatePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  // Rotate All Selected Pages
  const handleRotateSelected = () => {
    setPages((prev) =>
      prev.map((p) => (p.selected ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
    toast.success("Rotated selected pages.");
  };

  // Duplicate Page
  const handleDuplicatePage = (index: number) => {
    const target = pages[index];
    const clone: EditorPageItem = {
      ...target,
      id: `${target.id}-copy-${Date.now()}`,
      selected: false,
    };
    setPages((prev) => {
      const updated = [...prev];
      updated.splice(index + 1, 0, clone);
      return updated;
    });
    toast.success(`Duplicated Page ${index + 1}.`);
  };

  // Move Page Left (Before)
  const handleMoveLeft = (index: number) => {
    if (index <= 0) return;
    setPages((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      return updated;
    });
  };

  // Move Page Right (After)
  const handleMoveRight = (index: number) => {
    if (index >= pages.length - 1) return;
    setPages((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      return updated;
    });
  };

  // Move Page to Exact Number
  const handleConfirmMovePage = () => {
    if (movingPageIndex === null) return;
    const targetIdx = targetMovePageNumber - 1;
    if (targetIdx < 0 || targetIdx >= pages.length) {
      toast.error(`Please enter a valid page number between 1 and ${pages.length}.`);
      return;
    }

    setPages((prev) => {
      const updated = [...prev];
      const [item] = updated.splice(movingPageIndex, 1);
      updated.splice(targetIdx, 0, item);
      return updated;
    });

    toast.success(`Moved Page ${movingPageIndex + 1} to Page ${targetMovePageNumber}.`);
    setMovingPageIndex(null);
  };

  // Jump to specific page on grid
  const handleJumpToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(jumpPageNumber);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > pages.length) {
      toast.error(`Please enter a page number between 1 and ${pages.length}.`);
      return;
    }
    const element = document.getElementById(`page-card-${pageNum - 1}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("ring-4", "ring-primary");
      setTimeout(() => {
        element.classList.remove("ring-4", "ring-primary");
      }, 1500);
    }
    setJumpPageNumber("");
  };

  // Toggle Page Selection
  const togglePageSelect = (index: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === index ? { ...p, selected: !p.selected } : p))
    );
  };

  // Select / Deselect All
  const handleSelectAll = (select: boolean) => {
    setPages((prev) => prev.map((p) => ({ ...p, selected: select })));
  };

  // Drag and Drop Reordering Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedPageIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedPageIndex === null || draggedPageIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedPageIndex === null || draggedPageIndex === targetIndex) {
      setDraggedPageIndex(null);
      setDragOverIndex(null);
      return;
    }

    setPages((prev) => {
      const updated = [...prev];
      const [draggedItem] = updated.splice(draggedPageIndex, 1);
      updated.splice(targetIndex, 0, draggedItem);
      return updated;
    });

    toast.success(`Moved Page ${draggedPageIndex + 1} to Page ${targetIndex + 1}.`);
    setDraggedPageIndex(null);
    setDragOverIndex(null);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  // EXPORT AS PDF (Handles "auto", "all", or "selected")
  const handleExportPdf = async (mode: "auto" | "all" | "selected" = "auto") => {
    const targetPages =
      mode === "all"
        ? pages
        : mode === "selected"
        ? pages.filter((p) => p.selected)
        : selectedCount > 0
        ? pages.filter((p) => p.selected)
        : pages;

    if (targetPages.length === 0) {
      toast.error("No pages selected to export.");
      return;
    }

    setIsProcessing(true);
    const toastId = toast.loading(
      targetPages.length === 1
        ? "Extracting page as PDF..."
        : `Assembling ${targetPages.length} pages as PDF...`
    );

    try {
      const outputPdf = await PDFDocument.create();
      const loadedDocMap = new Map<number, PDFDocument>();

      for (let i = 0; i < targetPages.length; i++) {
        const item = targetPages[i];

        if (item.source.type === "pdf-page") {
          const docId = item.source.docIndex;
          let sourcePdf = loadedDocMap.get(docId);
          if (!sourcePdf) {
            const docInfo = sourceDocs.find((d) => d.id === docId);
            if (!docInfo) throw new Error("Source document not found");
            sourcePdf = await PDFDocument.load(docInfo.buffer.slice(0));
            loadedDocMap.set(docId, sourcePdf);
          }

          const [copiedPage] = await outputPdf.copyPages(sourcePdf, [item.source.originalPageIndex]);
          const currentRotation = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currentRotation + item.rotation) % 360));
          outputPdf.addPage(copiedPage);
        } else if (item.source.type === "image") {
          const imgBytes = await item.source.imageBlob.arrayBuffer();
          const embeddedImg = await outputPdf.embedJpg(imgBytes);

          const page = outputPdf.addPage([embeddedImg.width, embeddedImg.height]);
          page.drawImage(embeddedImg, {
            x: 0,
            y: 0,
            width: embeddedImg.width,
            height: embeddedImg.height,
          });

          if (item.rotation) {
            page.setRotation(degrees(item.rotation % 360));
          }
        } else if (item.source.type === "blank") {
          const page = outputPdf.addPage([595.28, 841.89]);
          if (item.rotation) {
            page.setRotation(degrees(item.rotation % 360));
          }
        }
      }

      const pdfBytes = await outputPdf.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });

      let outFileName = `${primaryFileName}-edited.pdf`;
      if (targetPages.length === 1) {
        const pageIdx = pages.indexOf(targetPages[0]) + 1;
        outFileName = `${primaryFileName}-page-${pageIdx}.pdf`;
      } else if (targetPages.length < pages.length) {
        outFileName = `${primaryFileName}-selected-${targetPages.length}-pages.pdf`;
      }

      downloadBlob(blob, outFileName);
      celebrate();
      toast.dismiss(toastId);
      toast.success(
        targetPages.length === 1
          ? `Downloaded single Page as PDF (${outFileName})!`
          : `Downloaded ${targetPages.length} pages as PDF (${outFileName})!`
      );
    } catch (err) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(err instanceof Error ? err.message : "Failed to export PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  // EXPORT AS HIGH-RES IMAGES (PNG or JPG) (Single file or ZIP archive)
  const handleExportImages = async (
    format: "png" | "jpg",
    mode: "auto" | "all" | "selected" = "auto"
  ) => {
    const targetPages =
      mode === "all"
        ? pages
        : mode === "selected"
        ? pages.filter((p) => p.selected)
        : selectedCount > 0
        ? pages.filter((p) => p.selected)
        : pages;

    if (targetPages.length === 0) {
      toast.error("No pages selected to export.");
      return;
    }

    setIsProcessing(true);
    const toastId = toast.loading(
      targetPages.length === 1
        ? `Rendering page as high-res ${format.toUpperCase()}...`
        : `Rendering ${targetPages.length} pages as ${format.toUpperCase()} (High-Res 300 DPI)...`
    );

    try {
      if (targetPages.length === 1) {
        const single = targetPages[0];
        const pageIdx = pages.indexOf(single) + 1;
        const blob = await renderPageToImageBlob(single, format === "png" ? "png" : "jpeg");
        const outName = `${primaryFileName}-page-${pageIdx}.${format}`;
        downloadBlob(blob, outName);
        celebrate();
        toast.dismiss(toastId);
        toast.success(`Downloaded Page ${pageIdx} as ${format.toUpperCase()}!`);
      } else {
        const zip = new JSZip();
        for (let i = 0; i < targetPages.length; i++) {
          const item = targetPages[i];
          const pageIdx = pages.indexOf(item) + 1;
          const pad = String(pageIdx).padStart(3, "0");
          const blob = await renderPageToImageBlob(item, format === "png" ? "png" : "jpeg");
          zip.file(`${primaryFileName}-page-${pad}.${format}`, blob);
        }

        const zipBytes = await zip.generateAsync({ type: "uint8array" });
        const zipBlob = new Blob([zipBytes], { type: "application/zip" });
        const outName = `${primaryFileName}-${targetPages.length}-pages-${format.toUpperCase()}.zip`;
        downloadBlob(zipBlob, outName);
        celebrate();
        toast.dismiss(toastId);
        toast.success(`Downloaded ${targetPages.length} pages as ${format.toUpperCase()} archive (${outName})!`);
      }
    } catch (err) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(`Failed to export ${format.toUpperCase()} images.`);
    } finally {
      setIsProcessing(false);
    }
  };

  // EXPORT EXACT INDIVIDUAL PAGE (Card-level 1-click download)
  const handleExportSinglePage = async (pageIndex: number, format: "pdf" | "png" | "jpg") => {
    const target = pages[pageIndex];
    if (!target) return;

    setIsProcessing(true);
    const toastId = toast.loading(`Preparing Page ${pageIndex + 1} as ${format.toUpperCase()}...`);

    try {
      if (format === "pdf") {
        const outputPdf = await PDFDocument.create();
        if (target.source.type === "pdf-page") {
          const docInfo = sourceDocs.find((d) => d.id === target.source.docIndex);
          if (!docInfo) throw new Error("Source document not found");
          const sourcePdf = await PDFDocument.load(docInfo.buffer.slice(0));
          const [copiedPage] = await outputPdf.copyPages(sourcePdf, [target.source.originalPageIndex]);
          const currentRotation = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currentRotation + target.rotation) % 360));
          outputPdf.addPage(copiedPage);
        } else if (target.source.type === "image") {
          const imgBytes = await target.source.imageBlob.arrayBuffer();
          const embeddedImg = await outputPdf.embedJpg(imgBytes);
          const page = outputPdf.addPage([embeddedImg.width, embeddedImg.height]);
          page.drawImage(embeddedImg, { x: 0, y: 0, width: embeddedImg.width, height: embeddedImg.height });
          if (target.rotation) page.setRotation(degrees(target.rotation % 360));
        } else {
          const page = outputPdf.addPage([595.28, 841.89]);
          if (target.rotation) page.setRotation(degrees(target.rotation % 360));
        }
        const pdfBytes = await outputPdf.save();
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        downloadBlob(blob, `${primaryFileName}-page-${pageIndex + 1}.pdf`);
      } else {
        const blob = await renderPageToImageBlob(target, format === "png" ? "png" : "jpeg");
        downloadBlob(blob, `${primaryFileName}-page-${pageIndex + 1}.${format}`);
      }

      celebrate();
      toast.dismiss(toastId);
      toast.success(`Downloaded Page ${pageIndex + 1} as ${format.toUpperCase()}!`);
    } catch (err) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(`Failed to export Page ${pageIndex + 1}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Top Navigation & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All Tools
        </Link>

        {/* 100% Client-Side Privacy Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shadow-soft">
          <Shield className="h-3.5 w-3.5" />
          <span>100% Client-Side Processing • Zero Server Pressure • Files Never Leave Device</span>
        </div>
      </div>

      {/* Main Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Visual PDF Page Editor & Organizer
            </h1>
            <p className="text-xs text-primary font-semibold uppercase tracking-wider">
              Browser-Powered Document Management
            </p>
          </div>
        </div>
        <p className="mt-2 text-muted-foreground max-w-3xl">
          Upload any PDF — even 100+ or 300+ pages. Visually view, delete, reorder, rotate, or insert custom PNG & JPG images converted directly to PDF pages at any exact position. Download the full document or extract specific pages in PDF, PNG, or JPG formats.
        </p>
      </div>

      {/* Upload Stage (When no document is loaded) */}
      {pages.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-border bg-card p-10 text-center shadow-elevated transition-colors hover:border-primary/50">
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handlePdfUpload(file);
            }}
          />

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-glow">
            <UploadCloud className="h-10 w-10" />
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold">Upload PDF Document</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Drag and drop your PDF here, or click to browse. Handles single-page flyers to 100+ or 300+ page books and reports.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              onClick={() => pdfInputRef.current?.click()}
              disabled={isProcessing}
              className="gap-2 rounded-xl bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing Document...
                </>
              ) : (
                <>
                  <FileText className="h-5 w-5" />
                  Select PDF File
                </>
              )}
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground border-t border-border/60 pt-6">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" /> Visual Thumbnails for every page
            </span>
            <span className="flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4 text-emerald-500" /> Export single or all pages as PDF/PNG/JPG
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-sky-500" /> 100% Offline & Private
            </span>
          </div>
        </div>
      ) : (
        /* Active Editor Workspace */
        <div className="space-y-6">
          {/* Top Control Bar */}
          <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card/95 p-4 shadow-elevated backdrop-blur-md">
            {/* Document Info */}
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display font-semibold text-sm truncate max-w-xs sm:max-w-md">
                  {primaryFileName}.pdf
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">{pages.length} Pages</span>
                  <span>•</span>
                  <span>{formatFileSize(fileSize)}</span>
                  {selectedCount > 0 && (
                    <>
                      <span>•</span>
                      <span className="font-semibold text-emerald-500">
                        {selectedCount} Selected
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Main Action Buttons & Download Split Dropdown */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Insert Image Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => openInsertImageModal(pages.length)}
                className="gap-1.5 rounded-xl border-border hover:border-primary/50 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4 text-emerald-500" />
                <span>+ Insert Image (PNG/JPG)</span>
              </Button>

              {/* Add Blank Page */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAddBlankPage(pages.length)}
                className="gap-1.5 rounded-xl border-border hover:border-primary/50 cursor-pointer"
              >
                <Plus className="h-4 w-4 text-sky-500" />
                <span>+ Blank Page</span>
              </Button>

              {/* Append another PDF */}
              <input
                ref={appendPdfInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAppendPdf(file);
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => appendPdfInputRef.current?.click()}
                className="gap-1.5 rounded-xl border-border hover:border-primary/50 cursor-pointer"
              >
                <FilePlus className="h-4 w-4 text-amber-500" />
                <span>+ Append PDF</span>
              </Button>

              {/* Primary Download Split Button with Format Dropdown */}
              <div className="relative inline-flex" ref={downloadMenuRef}>
                <Button
                  size="sm"
                  onClick={() => handleExportPdf("auto")}
                  disabled={isProcessing}
                  className="gap-2 rounded-l-xl rounded-r-none bg-[image:var(--gradient-sunset)] font-semibold text-primary-foreground shadow-elevated cursor-pointer"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>
                    {selectedCount === 1
                      ? `Download Page ${pages.findIndex((p) => p.selected) + 1} (PDF)`
                      : selectedCount > 1
                      ? `Download Selected (${selectedCount} Pages)`
                      : `Download PDF (${pages.length} Pages)`}
                  </span>
                </Button>

                {/* Dropdown Menu Trigger Button */}
                <button
                  type="button"
                  onClick={() => setIsDownloadMenuOpen((prev) => !prev)}
                  disabled={isProcessing}
                  title="Choose download format (PDF, PNG, JPG)"
                  aria-label="Download format options"
                  className="inline-flex h-9 items-center justify-center rounded-r-xl rounded-l-none border-l border-white/20 bg-[image:var(--gradient-sunset)] px-2.5 text-primary-foreground hover:brightness-110 transition-all cursor-pointer"
                >
                  <ChevronDown className={`h-4 w-4 transition-transform ${isDownloadMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Format Menu */}
                {isDownloadMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-border bg-card p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 backdrop-blur-md">
                    {/* Section 1: PDF Documents */}
                    <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      PDF Document Options
                    </div>
                    {selectedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsDownloadMenuOpen(false);
                          handleExportPdf("selected");
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium hover:bg-accent text-foreground transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          <span>Selected Only ({selectedCount} Page{selectedCount > 1 ? "s" : ""})</span>
                        </span>
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">.pdf</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsDownloadMenuOpen(false);
                        handleExportPdf("all");
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium hover:bg-accent text-foreground transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-sky-500" />
                        <span>All Pages ({pages.length} Pages)</span>
                      </span>
                      <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-bold text-sky-500">.pdf</span>
                    </button>

                    <div className="my-1.5 border-t border-border/60" />

                    {/* Section 2: High-Res Image Formats (PNG & JPG) */}
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      High-Resolution Images (300 DPI)
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsDownloadMenuOpen(false);
                        handleExportImages("png", "auto");
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium hover:bg-accent text-foreground transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-emerald-500" />
                        <span>
                          {selectedCount === 1
                            ? `Export Page ${pages.findIndex((p) => p.selected) + 1} as PNG`
                            : selectedCount > 1
                            ? `Export Selected (${selectedCount}) as PNG (ZIP)`
                            : `Export All as PNG (ZIP)`}
                        </span>
                      </span>
                      <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-500">.png</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsDownloadMenuOpen(false);
                        handleExportImages("jpg", "auto");
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium hover:bg-accent text-foreground transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-amber-500" />
                        <span>
                          {selectedCount === 1
                            ? `Export Page ${pages.findIndex((p) => p.selected) + 1} as JPG`
                            : selectedCount > 1
                            ? `Export Selected (${selectedCount}) as JPG (ZIP)`
                            : `Export All as JPG (ZIP)`}
                        </span>
                      </span>
                      <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-500">.jpg</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dedicated Selected Page Quick Action Strip */}
          {selectedCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2.5 shadow-soft animate-in fade-in">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <CheckSquare className="h-4 w-4" />
                <span>
                  {selectedCount === 1
                    ? `Page ${pages.findIndex((p) => p.selected) + 1} selected`
                    : `${selectedCount} Pages selected`}
                </span>
                <span className="text-muted-foreground font-normal">
                  — Quick download or convert selected page{selectedCount > 1 ? "s" : ""}:
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleExportPdf("selected")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportImages("png", "selected")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-emerald-500" />
                  <span>PNG {selectedCount > 1 ? "(ZIP)" : ""}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportImages("jpg", "selected")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                  <span>JPG {selectedCount > 1 ? "(ZIP)" : ""}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAll(false)}
                  className="text-xs text-muted-foreground hover:text-foreground ml-2 cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          )}

          {/* Secondary Toolbar (Bulk actions, View sizes, Selection, Jump to Page) */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/60 p-3 text-xs text-muted-foreground">
            {/* Selection Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectAll(selectedCount !== pages.length)}
                className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {selectedCount === pages.length ? (
                  <CheckSquare className="h-4 w-4 text-primary" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                <span>{selectedCount === pages.length ? "Deselect All" : "Select All"}</span>
              </button>

              {selectedCount > 0 && (
                <>
                  <span className="text-border">|</span>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Selected ({selectedCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRotateSelected}
                    className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary transition-colors cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Rotate Selected</span>
                  </button>
                </>
              )}
            </div>

            {/* Jump To Page Search */}
            <form onSubmit={handleJumpToPage} className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="number"
                min={1}
                max={pages.length}
                placeholder={`Go to page (1-${pages.length})`}
                value={jumpPageNumber}
                onChange={(e) => setJumpPageNumber(e.target.value)}
                className="w-36 rounded-lg border border-border bg-background px-2.5 py-1 text-xs outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="rounded-lg bg-accent px-2 py-1 text-xs font-semibold hover:bg-accent/80 text-foreground cursor-pointer"
              >
                Go
              </button>
            </form>

            {/* Thumbnail Sizing & Reset */}
            <div className="flex items-center gap-3">
              <span className="font-medium">Thumbnail Size:</span>
              <div className="inline-flex rounded-lg border border-border p-0.5 bg-background">
                {(["sm", "md", "lg"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setThumbnailSize(sz)}
                    className={`rounded px-2.5 py-1 uppercase text-[10px] font-bold transition-colors cursor-pointer ${
                      thumbnailSize === sz
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sz === "sm" ? "Small" : sz === "md" ? "Medium" : "Large"}
                  </button>
                ))}
              </div>

              <span className="text-border">|</span>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Reset will discard all changes. Continue?")) {
                    cancelRenderRef.current = true;
                    setPages([]);
                    setSourceDocs([]);
                    pdfDocProxiesRef.current.clear();
                  }
                }}
                className="text-muted-foreground hover:text-rose-500 transition-colors cursor-pointer"
              >
                Reset Document
              </button>
            </div>
          </div>

          {/* Thumbnail Progress Bar (renders progressively without freezing) */}
          {renderProgress && renderProgress.current < renderProgress.total && (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-primary shadow-soft">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Rendering thumbnails in background: {renderProgress.current} / {renderProgress.total} pages
                </span>
                <span className="font-mono font-bold">
                  {Math.round((renderProgress.current / renderProgress.total) * 100)}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-primary/20 overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-150"
                  style={{
                    width: `${(renderProgress.current / renderProgress.total) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Interactive Visual Page Grid */}
          <div
            className={`grid gap-4 sm:gap-6 ${
              thumbnailSize === "sm"
                ? "grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8"
                : thumbnailSize === "md"
                ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {pages.map((page, index) => {
              const isFirst = index === 0;
              const isLast = index === pages.length - 1;
              const isImage = page.source.type === "image";
              const isBlank = page.source.type === "blank";

              return (
                <div
                  key={page.id}
                  id={`page-card-${index}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`group relative flex flex-col rounded-2xl border transition-all duration-200 bg-card shadow-sm hover:shadow-elevated select-none ${
                    dragOverIndex === index
                      ? "border-primary ring-2 ring-primary scale-[1.02]"
                      : page.selected
                      ? "border-primary/80 ring-2 ring-primary/40"
                      : "border-border hover:border-border/90"
                  }`}
                >
                  {/* Card Header Bar */}
                  <div className="flex items-center justify-between p-2.5 border-b border-border/60 bg-muted/20">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePageSelect(index)}
                        className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        aria-label={`Select Page ${index + 1}`}
                      >
                        {page.selected ? (
                          <CheckSquare className="h-4 w-4 text-primary" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>

                      <span className="font-mono text-xs font-bold text-foreground">
                        Page {index + 1}
                      </span>
                    </div>

                    {/* Page Type Tag */}
                    {isImage ? (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                        IMG
                      </span>
                    ) : isBlank ? (
                      <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-bold text-sky-600 dark:text-sky-400">
                        BLANK
                      </span>
                    ) : (
                      page.rotation > 0 && (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-600 dark:text-amber-400">
                          {page.rotation}°
                        </span>
                      )
                    )}
                  </div>

                  {/* Thumbnail Preview Area */}
                  <div
                    onClick={() => togglePageSelect(index)}
                    className="relative flex h-60 w-full items-center justify-center p-3 bg-neutral-900/5 dark:bg-neutral-900/40 overflow-hidden cursor-pointer"
                  >
                    {page.thumbnailUrl ? (
                      <img
                        src={page.thumbnailUrl}
                        alt={`Page ${index + 1}`}
                        style={{ transform: `rotate(${page.rotation}deg)` }}
                        className="max-h-full max-w-full object-contain rounded shadow-sm transition-transform duration-200"
                      />
                    ) : (
                      /* Clean document mockup placeholder while rendering */
                      <div className="flex flex-col items-center justify-center p-4 text-center">
                        <div className="relative h-36 w-24 rounded border border-border/70 bg-card p-2 shadow-inner flex flex-col justify-between overflow-hidden animate-pulse">
                          <div className="space-y-1.5 opacity-30">
                            <div className="h-2 w-12 rounded bg-muted-foreground" />
                            <div className="h-1.5 w-16 rounded bg-muted-foreground" />
                            <div className="h-1.5 w-14 rounded bg-muted-foreground" />
                            <div className="h-1.5 w-18 rounded bg-muted-foreground" />
                          </div>
                          <div className="flex items-center justify-center">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          </div>
                          <div className="text-[9px] font-mono font-bold text-center text-muted-foreground">
                            p. {index + 1}
                          </div>
                        </div>
                        <span className="mt-2 text-[10px] text-muted-foreground font-medium">
                          Rendering Page {index + 1}...
                        </span>
                      </div>
                    )}

                    {/* Hover Zoom Overlay Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewPageIndex(index);
                      }}
                      className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-card/90 text-foreground opacity-0 shadow-md backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:text-primary cursor-pointer"
                      title="Inspect full page"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Quick Action Footer Toolbar */}
                  <div className="flex items-center justify-between border-t border-border/60 p-1.5 bg-muted/10 text-muted-foreground relative">
                    {/* Move Left / Right */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleMoveLeft(index)}
                        disabled={isFirst}
                        title="Move Left / Before"
                        className="p-1 rounded hover:bg-accent hover:text-foreground disabled:opacity-20 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveRight(index)}
                        disabled={isLast}
                        title="Move Right / After"
                        className="p-1 rounded hover:bg-accent hover:text-foreground disabled:opacity-20 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Central Actions: Rotate, Duplicate, Move-to */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleRotatePage(index)}
                        title="Rotate 90° Clockwise"
                        className="p-1 rounded hover:bg-accent hover:text-primary transition-colors cursor-pointer"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicatePage(index)}
                        title="Duplicate Page"
                        className="p-1 rounded hover:bg-accent hover:text-primary transition-colors cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMovingPageIndex(index);
                          setTargetMovePageNumber(index + 1);
                        }}
                        title="Move to specific page number..."
                        className="p-1 rounded hover:bg-accent hover:text-primary transition-colors cursor-pointer text-[10px] font-bold"
                      >
                        <MoveHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Single Page Download & Delete Actions */}
                    <div className="flex items-center gap-0.5">
                      {/* Individual Page Download Popover Menu */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardDownloadMenuIndex(cardDownloadMenuIndex === index ? null : index);
                          }}
                          title={`Export Page ${index + 1} (PDF, PNG, JPG)`}
                          className="p-1 rounded hover:bg-accent hover:text-primary transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>

                        {cardDownloadMenuIndex === index && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute bottom-full right-0 mb-1.5 w-44 rounded-xl border border-border bg-card p-1.5 shadow-xl z-40 animate-in fade-in zoom-in-95"
                          >
                            <p className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                              Save Page {index + 1} As:
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setCardDownloadMenuIndex(null);
                                handleExportSinglePage(index, "pdf");
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-accent text-foreground cursor-pointer"
                            >
                              <span>PDF Page</span>
                              <span className="rounded bg-primary/10 px-1 py-0.2 text-[9px] font-bold text-primary">.pdf</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCardDownloadMenuIndex(null);
                                handleExportSinglePage(index, "png");
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-accent text-foreground cursor-pointer"
                            >
                              <span>PNG Image</span>
                              <span className="rounded bg-emerald-500/10 px-1 py-0.2 text-[9px] font-bold text-emerald-500">.png</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCardDownloadMenuIndex(null);
                                handleExportSinglePage(index, "jpg");
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-accent text-foreground cursor-pointer"
                            >
                              <span>JPG Image</span>
                              <span className="rounded bg-amber-500/10 px-1 py-0.2 text-[9px] font-bold text-amber-500">.jpg</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Delete Page */}
                      <button
                        type="button"
                        onClick={() => handleDeletePage(index)}
                        title="Delete Page"
                        className="p-1 rounded hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Insert "+ Button" Indicator between pages */}
                  <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => openInsertImageModal(index + 1)}
                      title={`Insert Image or Page after Page ${index + 1}`}
                      className="grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: Insert Image / Photo Dialog */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-elevated">
            <button
              type="button"
              onClick={() => setIsImageModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <ImageIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">Convert & Insert Image</h3>
                <p className="text-xs text-muted-foreground">PNG, JPG, WebP photos converted to PDF pages</p>
              </div>
            </div>

            {/* Image Picker Dropzone */}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageFileSelect(file);
              }}
            />

            {!pendingImagePreview ? (
              <div
                onClick={() => imageInputRef.current?.click()}
                className="rounded-2xl border-2 border-dashed border-border bg-accent/20 p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              >
                <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-semibold">Click to select image file</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, or WebP</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative flex h-48 w-full items-center justify-center rounded-2xl border border-border bg-neutral-900/5 dark:bg-neutral-900/40 overflow-hidden p-2">
                  <img
                    src={pendingImagePreview}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain rounded"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImageFile(null);
                      setPendingImagePreview(null);
                    }}
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground text-center truncate">
                  {pendingImageFile?.name}
                </p>
              </div>
            )}

            {/* Position Picker */}
            <div className="mt-5 space-y-3">
              <Label className="text-xs font-semibold">Where to insert this image in the PDF?</Label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setImageInsertPosition("start")}
                  className={`rounded-xl border p-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    imageInsertPosition === "start"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  At Beginning (Page 1)
                </button>
                <button
                  type="button"
                  onClick={() => setImageInsertPosition("specific")}
                  className={`rounded-xl border p-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    imageInsertPosition === "specific"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  At Page {insertTargetIndex + 1}
                </button>
                <button
                  type="button"
                  onClick={() => setImageInsertPosition("end")}
                  className={`rounded-xl border p-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    imageInsertPosition === "end"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  At End (Page {pages.length + 1})
                </button>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImageModalOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmImageInsert}
                disabled={!pendingImageFile || isProcessing}
                className="gap-2 bg-[image:var(--gradient-sunset)] text-primary-foreground font-semibold cursor-pointer"
              >
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Insert Image as Page
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Fullscreen Zoom Preview Modal with Direct Single-Page Download Options */}
      {previewPageIndex !== null && pages[previewPageIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
          <div className="relative flex flex-col max-h-[92vh] max-w-4xl w-full rounded-3xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border/80 px-6 py-4 bg-muted/20">
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-lg">
                  Page {previewPageIndex + 1} of {pages.length}
                </span>
                {pages[previewPageIndex].source.type === "image" && (
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-500">
                    Inserted Image
                  </span>
                )}
                {pages[previewPageIndex].source.type === "blank" && (
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 text-xs font-bold text-sky-500">
                    Blank Page
                  </span>
                )}
              </div>

              {/* Header Single Page Quick Downloads */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportSinglePage(previewPageIndex, "pdf")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                  title="Download this page as PDF"
                >
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportSinglePage(previewPageIndex, "png")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                  title="Download this page as PNG"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-emerald-500" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportSinglePage(previewPageIndex, "jpg")}
                  className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent border border-border shadow-xs cursor-pointer"
                  title="Download this page as JPG"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                  <span>JPG</span>
                </button>

                <span className="text-border">|</span>

                <button
                  type="button"
                  onClick={() => handleRotatePage(previewPageIndex)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
                  title="Rotate 90°"
                >
                  <RotateCw className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPageIndex(null)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Image Body with High Res Render */}
            <div className="relative flex flex-1 items-center justify-center p-6 bg-neutral-950/40 overflow-auto min-h-[50vh]">
              {isHighResLoading && !highResPreviewUrl ? (
                <div className="flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                  <span className="text-xs text-muted-foreground">Rendering high-resolution 300 DPI preview...</span>
                </div>
              ) : (
                <img
                  src={highResPreviewUrl || pages[previewPageIndex].thumbnailUrl}
                  alt={`Page ${previewPageIndex + 1}`}
                  style={{
                    transform: `rotate(${pages[previewPageIndex].rotation}deg)`,
                  }}
                  className="max-h-[68vh] max-w-full object-contain rounded-lg shadow-elevated transition-transform duration-200"
                />
              )}
            </div>

            {/* Modal Footer (Prev / Next) */}
            <div className="flex items-center justify-between border-t border-border/80 px-6 py-3 bg-muted/20">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewPageIndex((prev) => Math.max(0, (prev ?? 0) - 1))}
                disabled={previewPageIndex <= 0}
                className="gap-1 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-xs text-muted-foreground font-mono">
                {previewPageIndex + 1} / {pages.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPreviewPageIndex((prev) => Math.min(pages.length - 1, (prev ?? 0) + 1))
                }
                disabled={previewPageIndex >= pages.length - 1}
                className="gap-1 cursor-pointer"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Move Page To Specific Number */}
      {movingPageIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-elevated">
            <button
              type="button"
              onClick={() => setMovingPageIndex(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-display text-lg font-bold mb-1">
              Move Page {movingPageIndex + 1}
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Enter target position between 1 and {pages.length}
            </p>

            <div className="space-y-3">
              <Label htmlFor="targetPage">Target Page Number</Label>
              <Input
                id="targetPage"
                type="number"
                min={1}
                max={pages.length}
                value={targetMovePageNumber}
                onChange={(e) => setTargetMovePageNumber(parseInt(e.target.value) || 1)}
                className="rounded-xl"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMovingPageIndex(null)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmMovePage}
                className="bg-[image:var(--gradient-sunset)] text-primary-foreground font-semibold cursor-pointer"
              >
                Confirm Move
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
