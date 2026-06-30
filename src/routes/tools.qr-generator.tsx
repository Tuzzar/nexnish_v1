import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type QRCodeType from "qrcode";
import { Download } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { celebrate } from "@/lib/celebrate";

export const Route = createFileRoute("/tools/qr-generator")({
  head: () => ({
    meta: [
      { title: "QR Code Generator — NexNish" },
      { name: "description", content: "Generate and download QR codes from any text or URL." },
    ],
  }),
  component: QrGen,
});

function QrGen() {
  const [text, setText] = useState("https://nexnish.com");
  const [dataUrl, setDataUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!text) {
      setDataUrl("");
      return;
    }
    let cancelled = false;
    import("qrcode").then(({ default: QRCode }: { default: typeof QRCodeType }) =>
      QRCode.toDataURL(text, { width: 512, margin: 2, color: { dark: "#0b0b0e", light: "#ffffff" } })
        .then((url) => !cancelled && setDataUrl(url))
        .catch(() => !cancelled && setDataUrl("")),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    void QRCode_unused_placeholder;
      .catch(() => setDataUrl(""));
  }, [text]);

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "nexnish-qr.png";
    a.click();
    celebrate("QR code downloaded!");
  };

  return (
    <ToolShell title="QR Code Generator" description="Type any text or URL — get a QR code you can download.">
      <div className="space-y-3">
        <Label htmlFor="qr-text">Text or URL</Label>
        <Input id="qr-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…" />
      </div>

      <div className="mt-8 flex flex-col items-center gap-6">
        <div className="rounded-2xl border border-border bg-white p-4">
          {dataUrl ? (
            <img src={dataUrl} alt="QR code" className="h-64 w-64" />
          ) : (
            <div className="grid h-64 w-64 place-items-center text-sm text-muted-foreground">No QR yet</div>
          )}
        </div>
        <Button onClick={download} disabled={!dataUrl}>
          <Download /> Download PNG
        </Button>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </ToolShell>
  );
}
