import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Download, Link as LinkIcon, Mail, MessageCircle, Phone, Type, Wifi } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { celebrate } from "@/lib/celebrate";
import { SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/tools/qr-generator")({
  head: () => ({
    meta: [
      { title: "Free QR Code Generator — Links, Wi-Fi, WhatsApp | NexNish" },
      {
        name: "description",
        content:
          "Create custom QR codes for links, text, Wi-Fi, WhatsApp, email and phone. Pick colours, size and error correction, then download PNG or SVG. Free, no signup.",
      },
    ],
  }),
  component: QrGen,
});

type QrType = "url" | "text" | "wifi" | "whatsapp" | "email" | "phone";
type Ecc = "L" | "M" | "Q" | "H";

const TYPES: { id: QrType; label: string; icon: typeof LinkIcon }[] = [
  { id: "url", label: "Link", icon: LinkIcon },
  { id: "text", label: "Text", icon: Type },
  { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "email", label: "Email", icon: Mail },
  { id: "phone", label: "Phone", icon: Phone },
];

const ECC_LEVELS: { id: Ecc; label: string }[] = [
  { id: "L", label: "Low (7%)" },
  { id: "M", label: "Medium (15%)" },
  { id: "Q", label: "Quartile (25%)" },
  { id: "H", label: "High (30%)" },
];

/** Escape special characters in Wi-Fi QR payloads. */
const wifiEscape = (v: string) => v.replace(/([\\;,:"])/g, "\\$1");

function QrGen() {
  const [type, setType] = useState<QrType>("url");
  const [url, setUrl] = useState(SITE_URL);
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiSec, setWifiSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [waNumber, setWaNumber] = useState("");
  const [waMessage, setWaMessage] = useState("");
  const [email, setEmail] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [phone, setPhone] = useState("");

  const [fg, setFg] = useState("#0b0b0e");
  const [bg, setBg] = useState("#ffffff");
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [ecc, setEcc] = useState<Ecc>("M");

  const [dataUrl, setDataUrl] = useState("");
  const [svg, setSvg] = useState("");

  const payload = useMemo(() => {
    switch (type) {
      case "url":
        return url.trim();
      case "text":
        return text;
      case "wifi":
        return ssid
          ? `WIFI:T:${wifiSec};S:${wifiEscape(ssid)};${wifiSec === "nopass" ? "" : `P:${wifiEscape(wifiPass)};`};`
          : "";
      case "whatsapp": {
        const n = waNumber.replace(/\D/g, "");
        if (!n) return "";
        return `https://wa.me/${n}${waMessage ? `?text=${encodeURIComponent(waMessage)}` : ""}`;
      }
      case "email":
        return email
          ? `mailto:${email}${emailSubject ? `?subject=${encodeURIComponent(emailSubject)}` : ""}`
          : "";
      case "phone":
        return phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";
    }
  }, [type, url, text, ssid, wifiPass, wifiSec, waNumber, waMessage, email, emailSubject, phone]);

  useEffect(() => {
    if (!payload) {
      setDataUrl("");
      setSvg("");
      return;
    }
    let cancelled = false;
    const opts = { margin, errorCorrectionLevel: ecc, color: { dark: fg, light: bg } };
    import("qrcode").then(({ default: QRCode }) =>
      Promise.all([
        QRCode.toDataURL(payload, { ...opts, width: size }),
        QRCode.toString(payload, { ...opts, type: "svg", width: size }),
      ])
        .then(([png, svgStr]) => {
          if (cancelled) return;
          setDataUrl(png);
          setSvg(svgStr);
        })
        .catch(() => {
          if (cancelled) return;
          setDataUrl("");
          setSvg("");
        }),
    );
    return () => {
      cancelled = true;
    };
  }, [payload, fg, bg, size, margin, ecc]);

  const download = (format: "png" | "svg") => {
    const a = document.createElement("a");
    if (format === "png") {
      if (!dataUrl) return;
      a.href = dataUrl;
    } else {
      if (!svg) return;
      a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    }
    a.download = `nexnish-qr-${type}.${format}`;
    a.click();
    if (format === "svg") setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    celebrate("QR code downloaded!");
  };

  return (
    <ToolShell
      title="QR Code Generator"
      description="Create QR codes for links, text, Wi-Fi, WhatsApp, email or phone — customise colours and download PNG or SVG."
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          {/* Type */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR code type">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={type === t.id}
                onClick={() => setType(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  type === t.id
                    ? "border-primary bg-[image:var(--gradient-sunset)] text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <t.icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            ))}
          </div>

          {/* Content fields */}
          <div className="space-y-4">
            {type === "url" && (
              <Field label="Website URL" id="qr-url">
                <Input
                  id="qr-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://…"
                />
              </Field>
            )}
            {type === "text" && (
              <Field label="Text" id="qr-text">
                <Textarea
                  id="qr-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Any text…"
                  className="min-h-24"
                />
              </Field>
            )}
            {type === "wifi" && (
              <>
                <Field label="Network name (SSID)" id="qr-ssid">
                  <Input id="qr-ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Security" id="qr-sec">
                    <select
                      id="qr-sec"
                      value={wifiSec}
                      onChange={(e) => setWifiSec(e.target.value as typeof wifiSec)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">No password</option>
                    </select>
                  </Field>
                  {wifiSec !== "nopass" && (
                    <Field label="Password" id="qr-pass">
                      <Input
                        id="qr-pass"
                        value={wifiPass}
                        onChange={(e) => setWifiPass(e.target.value)}
                      />
                    </Field>
                  )}
                </div>
              </>
            )}
            {type === "whatsapp" && (
              <>
                <Field label="WhatsApp number (with country code)" id="qr-wa">
                  <Input
                    id="qr-wa"
                    value={waNumber}
                    onChange={(e) => setWaNumber(e.target.value)}
                    placeholder="8801XXXXXXXXX"
                    inputMode="tel"
                  />
                </Field>
                <Field label="Pre-filled message (optional)" id="qr-wa-msg">
                  <Input
                    id="qr-wa-msg"
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                  />
                </Field>
              </>
            )}
            {type === "email" && (
              <>
                <Field label="Email address" id="qr-email">
                  <Input
                    id="qr-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>
                <Field label="Subject (optional)" id="qr-subject">
                  <Input
                    id="qr-subject"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </Field>
              </>
            )}
            {type === "phone" && (
              <Field label="Phone number" id="qr-phone">
                <Input
                  id="qr-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801XXXXXXXXX"
                  inputMode="tel"
                />
              </Field>
            )}
          </div>

          {/* Design */}
          <div className="grid gap-4 rounded-xl border border-border bg-background/50 p-4 sm:grid-cols-2">
            <ColorField label="Foreground" value={fg} onChange={setFg} />
            <ColorField label="Background" value={bg} onChange={setBg} />
            <Field label={`Size: ${size}px`} id="qr-size">
              <input
                id="qr-size"
                type="range"
                min={128}
                max={1024}
                step={64}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </Field>
            <Field label={`Margin: ${margin}`} id="qr-margin">
              <input
                id="qr-margin"
                type="range"
                min={0}
                max={8}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </Field>
            <Field label="Error correction" id="qr-ecc">
              <select
                id="qr-ecc"
                value={ecc}
                onChange={(e) => setEcc(e.target.value as Ecc)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {ECC_LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        {/* Preview */}
        <div className="flex flex-col items-center gap-4 lg:w-72">
          <div className="rounded-2xl border border-border p-4" style={{ backgroundColor: bg }}>
            {dataUrl ? (
              <img src={dataUrl} alt="Generated QR code" className="h-64 w-64" />
            ) : (
              <div className="grid h-64 w-64 place-items-center text-center text-sm text-neutral-500">
                Fill in the details to generate a QR code
              </div>
            )}
          </div>
          <div className="flex w-full gap-2">
            <Button className="flex-1" onClick={() => download("png")} disabled={!dataUrl}>
              <Download /> PNG
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              onClick={() => download("svg")}
              disabled={!svg}
            >
              <Download /> SVG
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Tip: keep strong contrast between colours so every phone can scan it.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  // Let the user type freely; only commit complete hex colours.
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} colour`}
          className="h-10 w-12 cursor-pointer rounded-md border border-input bg-background p-1"
        />
        <Input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value);
          }}
          aria-label={`${label} hex value`}
          className="font-mono"
        />
      </div>
    </div>
  );
}
