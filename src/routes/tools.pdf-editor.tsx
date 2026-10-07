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
  FileSpreadsheet,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { celebrate } from "@/lib/celebrate";
import { toast } from "sonner";
import { PDFDocument, degrees } from "pdf-lib";

export const Route = createFileRoute("/tools/pdf-editor")({
  head: () => ({
    meta: [
      { title: "Visual PDF Page Editor — NexNish" },
      {
        name: "description",
        content:
          "Visual, in-browser PDF page editor. View all pages, remove, reorder, rotate & insert PNG/JPG images at any position. 100% private with zero server load.",
      },
      { property: "og:title", content: "Visual PDF Page Editor — NexNish" },
      {
        property: "og:description",
        content:
          "Manage PDF pages visually directly in your browser. Rearrange, delete, rotate, and insert photos into any PDF with zero server upload.",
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

export function PdfEditorPage() {
  const [sourceDocs, setSourceDocs] = useState<SourceDoc[]>([]);
  const [pages, setPages] = useState<EditorPageItem[]>([]);
  const [primaryFileName, setPrimaryFileName] = useState<string>("document");
  const [fileSize, setFileSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [renderProgress, setRenderProgress] = useState<{ current: number; total: number } | null>(null);

  // Drag and drop page reordering state
  const [draggedPageIndex, setDraggedPageIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Zoom / Fullscreen Preview Modal
  const [previewPageIndex, setPreviewPageIndex] = useState<number | null>(null);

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

  // File Inputs
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const appendPdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Format File Size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Render thumbnail for a specific PDF page using pdfjs-dist
  const renderPdfPageThumbnail = async (
    buffer: ArrayBuffer,
    pageIndex: number,
    scale = 0.35
  ): Promise<string> => {
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://unpkg.com/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        cMapUrl: "https://unpkg.com/pdfjs-dist@4.10.38/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      // pdfjs pages are 1-indexed
      const page = await pdf.getPage(pageIndex + 1);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");

      if (!ctx) return "";

      await page.render({
        canvasContext: ctx,
        viewport,
      }).promise;

      return canvas.toDataURL("image/jpeg", 0.85);
    } catch (err) {
      console.error("Error rendering PDF thumbnail:", err);
      return "";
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

    setIsProcessing(true);
    setRenderProgress({ current: 0, total: 0 });

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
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
          buffer,
          pageCount: count,
        },
      ]);

      // Initialize initial page placeholders immediately for rapid response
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
      setRenderProgress({ current: 0, total: count });

      // Progressively generate thumbnails in batches
      const batchSize = 4;
      for (let i = 0; i < count; i += batchSize) {
        const batchEnd = Math.min(i + batchSize, count);
        const batchPromises = [];

        for (let j = i; j < batchEnd; j++) {
          batchPromises.push(
            renderPdfPageThumbnail(buffer, j).then((thumb) => ({
              index: j,
              thumb,
            }))
          );
        }

        const results = await Promise.all(batchPromises);

        setPages((prev) => {
          const updated = [...prev];
          results.forEach(({ index, thumb }) => {
            if (updated[index]) {
              updated[index] = { ...updated[index], thumbnailUrl: thumb };
            }
          });
          return updated;
        });

        setRenderProgress({ current: batchEnd, total: count });
        // Allow UI to breathe
        await new Promise((r) => setTimeout(r, 10));
      }

      toast.success(`Loaded "${file.name}" (${count} pages) successfully.`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load PDF. It might be corrupted or protected.");
    } finally {
      setIsProcessing(false);
      setRenderProgress(null);
    }
  };

  // Handle Appending / Inserting Another PDF
  const handleAppendPdf = async (file: File) => {
    if (!file || (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      toast.error("Please upload a valid PDF file to append.");
      return;
    }

    setIsProcessing(true);

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = pdfDoc.getPageCount();

      const newDocIndex = sourceDocs.length;
      const newSourceDoc: SourceDoc = {
        id: newDocIndex,
        name: file.name,
        buffer,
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

      // Append to current pages
      setPages((prev) => [...prev, ...newPageItems]);

      // Progressively generate thumbnails for new pages
      for (let i = 0; i < count; i++) {
        const thumb = await renderPdfPageThumbnail(buffer, i);
        setPages((prev) =>
          prev.map((p) =>
            p.source.type === "pdf-page" &&
            p.source.docIndex === newDocIndex &&
            p.source.originalPageIndex === i
              ? { ...p, thumbnailUrl: thumb }
              : p
          )
        );
      }

      toast.success(`Appended ${count} pages from "${file.name}".`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to append PDF.");
    } finally {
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
    // Generate clean blank page thumbnail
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

  // Export Reassembled PDF (100% Client-Side via pdf-lib)
  const handleExportPdf = async () => {
    if (pages.length === 0) {
      toast.error("No pages to export.");
      return;
    }

    setIsProcessing(true);
    const toastId = toast.loading("Assembling your PDF document locally in browser...");

    try {
      const outputPdf = await PDFDocument.create();

      // Cache loaded source PDFDocuments so we parse buffers only once
      const loadedDocMap = new Map<number, PDFDocument>();

      for (let i = 0; i < pages.length; i++) {
        const item = pages[i];

        if (item.source.type === "pdf-page") {
          const docId = item.source.docIndex;
          let sourcePdf = loadedDocMap.get(docId);
          if (!sourcePdf) {
            const docInfo = sourceDocs.find((d) => d.id === docId);
            if (!docInfo) throw new Error("Source document not found");
            sourcePdf = await PDFDocument.load(docInfo.buffer);
            loadedDocMap.set(docId, sourcePdf);
          }

          const [copiedPage] = await outputPdf.copyPages(sourcePdf, [item.source.originalPageIndex]);
          const currentRotation = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currentRotation + item.rotation) % 360));
          outputPdf.addPage(copiedPage);
        } else if (item.source.type === "image") {
          const imgBytes = await item.source.imageBlob.arrayBuffer();
          const embeddedImg = await outputPdf.embedJpg(imgBytes);

          // Standardize page to match image aspect ratio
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
          // Standard A4: 595.28 x 841.89
          const page = outputPdf.addPage([595.28, 841.89]);
          if (item.rotation) {
            page.setRotation(degrees(item.rotation % 360));
          }
        }
      }

      const pdfBytes = await outputPdf.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${primaryFileName}-edited.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      celebrate();
      toast.dismiss(toastId);
      toast.success(`Downloaded "${primaryFileName}-edited.pdf" (${pages.length} pages)!`);
    } catch (err) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(err instanceof Error ? err.message : "Failed to export PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedCount = pages.filter((p) => p.selected).length;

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
          Upload any PDF — even 100+ pages. Visually view, delete, reorder, rotate, or insert custom PNG & JPG images converted directly to PDF pages at any exact position. Everything executes smoothly on your computer with complete privacy.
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
            Drag and drop your PDF here, or click to browse. Handles single-page flyers to 100+ page books and reports.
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
              <ImageIcon className="h-4 w-4 text-emerald-500" /> Insert PNG / JPG anywhere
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

            {/* Main Action Buttons */}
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

              {/* Export & Download Primary Button */}
              <Button
                size="sm"
                onClick={handleExportPdf}
                disabled={isProcessing}
                className="gap-2 rounded-xl bg-[image:var(--gradient-sunset)] font-semibold text-primary-foreground shadow-elevated transition-transform hover:-translate-y-0.5 disabled:opacity-70 cursor-pointer"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Download Edited PDF</span>
              </Button>
            </div>
          </div>

          {/* Secondary Toolbar (Bulk actions, View sizes, Selection) */}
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
                    setPages([]);
                    setSourceDocs([]);
                  }
                }}
                className="text-muted-foreground hover:text-rose-500 transition-colors cursor-pointer"
              >
                Reset Document
              </button>
            </div>
          </div>

          {/* Thumbnail Progress Bar (if rendering large documents) */}
          {renderProgress && renderProgress.current < renderProgress.total && (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-primary animate-pulse">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold">
                  Generating crisp thumbnails: {renderProgress.current} / {renderProgress.total} pages
                </span>
                <span>{Math.round((renderProgress.current / renderProgress.total) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-primary/20 overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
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
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <Loader2 className="h-6 w-6 animate-spin mb-1 text-primary" />
                        <span className="text-[10px]">Rendering...</span>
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
                  <div className="flex items-center justify-between border-t border-border/60 p-1.5 bg-muted/10 text-muted-foreground">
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

      {/* MODAL 2: Fullscreen Zoom Preview Modal */}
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
              </div>
              <div className="flex items-center gap-2">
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

            {/* Modal Image Body */}
            <div className="relative flex flex-1 items-center justify-center p-6 bg-neutral-950/40 overflow-auto">
              <img
                src={pages[previewPageIndex].thumbnailUrl}
                alt={`Page ${previewPageIndex + 1}`}
                style={{
                  transform: `rotate(${pages[previewPageIndex].rotation}deg)`,
                }}
                className="max-h-[68vh] max-w-full object-contain rounded-lg shadow-elevated transition-transform duration-200"
              />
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
              <span className="text-xs text-muted-foreground">
                Use arrow keys or buttons to navigate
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
