import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Layers,
  Scissors,
  CheckCircle2,
  Shield,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { celebrate } from "@/lib/celebrate";
import { toast } from "sonner";
import { PDFDocument } from "pdf-lib";

export const Route = createFileRoute("/tools/pdf-tools")({
  head: () => ({
    meta: [
      { title: "PDF Merger & Splitter — NexNish" },
      {
        name: "description",
        content: "Merge multiple PDF files into one or split PDF pages instantly in your browser. 100% private, fast, and free with zero server uploads.",
      },
      { property: "og:title", content: "PDF Merger & Splitter — NexNish" },
      {
        property: "og:description",
        content: "Combine or split PDF files directly on your device with complete privacy.",
      },
    ],
  }),
  component: PdfToolsPage,
});

type PdfFileItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function PdfToolsPage() {
  const [activeTab, setActiveTab] = useState<"merge" | "split">("merge");

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<PdfFileItem[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const mergeInputRef = useRef<HTMLInputElement | null>(null);

  // Split state
  const [splitFile, setSplitFile] = useState<PdfFileItem | null>(null);
  const [pageRange, setPageRange] = useState<string>("1");
  const [isSplitting, setIsSplitting] = useState(false);
  const splitInputRef = useRef<HTMLInputElement | null>(null);

  // Handle file addition for Merge
  const handleMergeFilesAdded = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newItems: PdfFileItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        toast.error(`"${file.name}" is not a PDF file.`);
        continue;
      }

      try {
        const buffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        const count = pdfDoc.getPageCount();

        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          name: file.name,
          size: file.size,
          pageCount: count,
        });
      } catch {
        toast.error(`Could not read "${file.name}". It might be password-protected.`);
      }
    }

    if (newItems.length > 0) {
      setMergeFiles((prev) => [...prev, ...newItems]);
      toast.success(`Added ${newItems.length} PDF file(s).`);
    }

    if (mergeInputRef.current) mergeInputRef.current.value = "";
  };

  const moveMergeItem = (index: number, direction: "up" | "down") => {
    setMergeFiles((prev) => {
      const copy = [...prev];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= copy.length) return prev;
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const removeMergeItem = (id: string) => {
    setMergeFiles((prev) => prev.filter((item) => item.id !== id));
  };

  // Perform PDF Merge
  const handleMergeSubmit = async () => {
    if (mergeFiles.length < 2) {
      toast.error("Please add at least 2 PDF files to merge.");
      return;
    }

    setIsMerging(true);
    try {
      const mergedPdf = await PDFDocument.create();

      for (const item of mergeFiles) {
        const arrayBuffer = await item.file.arrayBuffer();
        const donorPdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(donorPdf, donorPdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `merged-document-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      celebrate("PDFs merged successfully!", `Combined ${mergeFiles.length} files into one document.`);
    } catch {
      toast.error("Failed to merge PDFs. Please check file permissions.");
    } finally {
      setIsMerging(false);
    }
  };

  // Handle single file for Split
  const handleSplitFileAdded = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a valid PDF file.");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = pdfDoc.getPageCount();

      setSplitFile({
        id: file.name,
        file,
        name: file.name,
        size: file.size,
        pageCount: count,
      });

      // Default range: 1 to total
      setPageRange(count > 1 ? `1-${count}` : "1");
      toast.success(`Loaded "${file.name}" with ${count} pages.`);
    } catch {
      toast.error("Could not read this PDF. It may be encrypted or password-protected.");
    }

    if (splitInputRef.current) splitInputRef.current.value = "";
  };

  // Parse page range string e.g. "1-3, 5, 7-9" into array of 0-based page indexes
  const parsePageNumbers = (rangeStr: string, total: number): number[] => {
    const parts = rangeStr.split(",").map((s) => s.trim()).filter(Boolean);
    const indices = new Set<number>();

    for (const part of parts) {
      if (part.includes("-")) {
        const [startStr, endStr] = part.split("-").map((s) => s.trim());
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const from = Math.max(1, Math.min(start, end));
          const to = Math.min(total, Math.max(start, end));
          for (let p = from; p <= to; p++) {
            indices.add(p - 1);
          }
        }
      } else {
        const single = parseInt(part, 10);
        if (!isNaN(single) && single >= 1 && single <= total) {
          indices.add(single - 1);
        }
      }
    }

    return Array.from(indices).sort((a, b) => a - b);
  };

  // Perform PDF Split
  const handleSplitSubmit = async () => {
    if (!splitFile) {
      toast.error("Please upload a PDF file first.");
      return;
    }

    const pageIndices = parsePageNumbers(pageRange, splitFile.pageCount);
    if (pageIndices.length === 0) {
      toast.error(`Please provide valid page numbers between 1 and ${splitFile.pageCount}.`);
      return;
    }

    setIsSplitting(true);
    try {
      const buffer = await splitFile.file.arrayBuffer();
      const donorPdf = await PDFDocument.load(buffer);
      const newPdf = await PDFDocument.create();

      const copiedPages = await newPdf.copyPages(donorPdf, pageIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${splitFile.name.replace(/\.pdf$/i, "")}-pages.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      celebrate("Pages extracted successfully!", `Extracted ${pageIndices.length} page(s) into a new PDF.`);
    } catch {
      toast.error("Failed to split PDF. Please try again.");
    } finally {
      setIsSplitting(false);
    }
  };

  const totalMergePages = mergeFiles.reduce((acc, f) => acc + f.pageCount, 0);

  return (
    <ToolShell
      title="PDF Merger & Splitter"
      description="Combine multiple PDF documents into one or extract selected page ranges into a fresh PDF. 100% client-side with zero server uploads."
    >
      <div className="space-y-6">
        {/* Tab Switcher */}
        <div className="flex rounded-xl border border-border bg-surface/40 p-1">
          <button
            onClick={() => setActiveTab("merge")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-all ${
              activeTab === "merge"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Layers className="h-4 w-4 text-primary" />
            Merge Multiple PDFs
          </button>
          <button
            onClick={() => setActiveTab("split")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-all ${
              activeTab === "split"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Scissors className="h-4 w-4 text-primary" />
            Split / Extract Pages
          </button>
        </div>

        {/* TAB 1: MERGE PDFS */}
        {activeTab === "merge" && (
          <div className="space-y-6 animate-fade-in">
            {/* Upload Box */}
            <div
              onClick={() => mergeInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleMergeFilesAdded(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/80 bg-surface/30 p-8 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-surface/50"
            >
              <div className="grid h-12 w-12 place-items-center rounded-full bg-accent text-primary mb-3">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="font-display text-sm font-semibold text-foreground">
                Click to browse or drag & drop PDF files
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Select 2 or more PDF documents to merge into a single file
              </p>
              <input
                ref={mergeInputRef}
                type="file"
                accept="application/pdf"
                multiple
                onChange={(e) => handleMergeFilesAdded(e.target.files)}
                className="hidden"
              />
            </div>

            {/* File List */}
            {mergeFiles.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground px-1">
                  <span>Files in merge sequence ({mergeFiles.length} files • {totalMergePages} pages)</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMergeFiles([])}
                    className="h-7 text-xs text-destructive hover:bg-destructive/10"
                  >
                    Clear All
                  </Button>
                </div>

                <div className="divide-y divide-border/60 rounded-xl border border-border bg-card overflow-hidden">
                  {mergeFiles.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between p-3.5 gap-3 hover:bg-surface/40 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-accent text-[11px] font-bold text-primary">
                          {index + 1}
                        </span>
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {formatFileSize(item.size)} • {item.pageCount} {item.pageCount === 1 ? "page" : "pages"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={index === 0}
                          onClick={() => moveMergeItem(index, "up")}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={index === mergeFiles.length - 1}
                          onClick={() => moveMergeItem(index, "down")}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMergeItem(item.id)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          title="Remove file"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Merge Action Button */}
                <div className="pt-2">
                  <Button
                    onClick={handleMergeSubmit}
                    disabled={isMerging || mergeFiles.length < 2}
                    className="w-full bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 py-6 text-sm font-semibold"
                  >
                    {isMerging ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    {isMerging ? "Merging in Browser..." : `Merge ${mergeFiles.length} PDFs & Download`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SPLIT PDF */}
        {activeTab === "split" && (
          <div className="space-y-6 animate-fade-in">
            {!splitFile ? (
              <div
                onClick={() => splitInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleSplitFileAdded(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/80 bg-surface/30 p-8 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-surface/50"
              >
                <div className="grid h-12 w-12 place-items-center rounded-full bg-accent text-primary mb-3">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="font-display text-sm font-semibold text-foreground">
                  Click to select the PDF you want to split
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Upload a PDF document to extract specific pages or page ranges
                </p>
                <input
                  ref={splitInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleSplitFileAdded(e.target.files)}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
                {/* Uploaded File Header */}
                <div className="flex items-center justify-between pb-4 border-b border-border/60">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{splitFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(splitFile.size)} • Total {splitFile.pageCount} Pages
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSplitFile(null)}
                    className="gap-1.5 text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Change PDF
                  </Button>
                </div>

                {/* Page Selection Controls */}
                <div className="space-y-3">
                  <Label htmlFor="page-range" className="text-xs font-semibold">
                    Page Numbers to Extract
                  </Label>
                  <Input
                    id="page-range"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="e.g. 1-3, 5, 8-10"
                    className="font-mono text-sm"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <p>
                      Syntax: use commas and hyphens (e.g., <code className="bg-surface px-1 py-0.5 rounded text-foreground">1-2, 4</code>)
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPageRange("1")}
                        className="h-6 text-[11px] px-2"
                      >
                        First Page
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPageRange(`1-${splitFile.pageCount}`)}
                        className="h-6 text-[11px] px-2"
                      >
                        All Pages
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Split Action */}
                <Button
                  onClick={handleSplitSubmit}
                  disabled={isSplitting}
                  className="w-full bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 py-5 text-sm font-semibold"
                >
                  {isSplitting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  {isSplitting ? "Extracting Pages..." : "Extract Pages & Download PDF"}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Security & Features Checklist */}
        <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-border/80 bg-surface/30 p-4 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span><strong>Zero Server Uploads:</strong> PDF merging and page extraction happen entirely in your web browser.</span>
          </div>
          <div className="flex items-start gap-2">
            <Shield className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span><strong>Full Privacy:</strong> Bank statements, contracts, and confidential documents never leave your computer.</span>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
