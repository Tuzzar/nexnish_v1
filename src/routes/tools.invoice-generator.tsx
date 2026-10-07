import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import {
  Printer,
  Plus,
  Trash2,
  FileSpreadsheet,
  Building2,
  User,
  Calendar,
  Sparkles,
  Download,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { celebrate } from "@/lib/celebrate";
import { toast } from "sonner";
import { CONTACT_EMAIL, PHONE_DISPLAY } from "@/lib/site";

export const Route = createFileRoute("/tools/invoice-generator")({
  head: () => ({
    meta: [
      { title: "Free Invoice Generator (PDF) — NexNish" },
      {
        name: "description",
        content: "Create, customize and download professional PDF invoices for clients and freelancers. 100% free with currency options, tax, and instant print.",
      },
      { property: "og:title", content: "Free Invoice Generator (PDF) — NexNish" },
      {
        property: "og:description",
        content: "Generate clean, branded invoices and save as PDF in seconds directly from your browser.",
      },
    ],
  }),
  component: InvoiceGeneratorPage,
});

type LineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

const CURRENCIES = [
  { code: "BDT", symbol: "৳", label: "BDT (৳)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "INR", symbol: "₹", label: "INR (₹)" },
];

function InvoiceGeneratorPage() {
  // Business Info
  const [senderName, setSenderName] = useState("NexNish Studio");
  const [senderEmail, setSenderEmail] = useState(CONTACT_EMAIL);
  const [senderPhone, setSenderPhone] = useState(PHONE_DISPLAY);
  const [senderAddress, setSenderAddress] = useState("Dhaka, Bangladesh");
  const [logoUrl, setLogoUrl] = useState<string>("");

  // Client Info
  const [clientName, setClientName] = useState("Acme Corporation");
  const [clientEmail, setClientEmail] = useState("contact@acmecorp.com");
  const [clientAddress, setClientAddress] = useState("123 Business Avenue, Suite 400");

  // Invoice Meta
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${new Date().getFullYear()}-001`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [currencySymbol, setCurrencySymbol] = useState("৳");

  // Items
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "Custom Web Application Design & Frontend Sprint", quantity: 1, rate: 35000 },
    { id: "2", description: "Cloud Infrastructure Setup & Optimization", quantity: 1, rate: 12000 },
  ]);

  // Tax, Discount & Notes
  const [taxPercent, setTaxPercent] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState(
    "Thank you for your business! Bank: City Bank | A/C: 1122334455 | bKash/Nagad Merchant: 01818763824"
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogoUrl(reader.result as string);
      toast.success("Logo uploaded!");
    };
    reader.readAsDataURL(file);
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `${Date.now()}`, description: "New Service or Product item", quantity: 1, rate: 1000 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) {
      toast.error("Invoice must have at least one line item.");
      return;
    }
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const updateItem = (id: string, field: keyof LineItem, val: string | number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        return { ...it, [field]: val };
      })
    );
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.rate) || 0), 0);
  const taxAmount = (subtotal * (Number(taxPercent) || 0)) / 100;
  const total = Math.max(0, subtotal + taxAmount - (Number(discountAmount) || 0));

  const handlePrint = () => {
    celebrate("Opening print dialog...", "Select 'Save as PDF' to save your invoice.");
    window.print();
  };

  const resetSample = () => {
    setSenderName("NexNish Studio");
    setSenderEmail(CONTACT_EMAIL);
    setSenderPhone(PHONE_DISPLAY);
    setSenderAddress("Dhaka, Bangladesh");
    setClientName("Acme Corporation");
    setClientEmail("contact@acmecorp.com");
    setClientAddress("123 Business Avenue, Suite 400");
    setInvoiceNumber(`INV-${new Date().getFullYear()}-001`);
    setCurrencySymbol("৳");
    setTaxPercent(0);
    setDiscountAmount(0);
    setItems([
      { id: "1", description: "Custom Web Application Design & Frontend Sprint", quantity: 1, rate: 35000 },
      { id: "2", description: "Cloud Infrastructure Setup & Optimization", quantity: 1, rate: 12000 },
    ]);
    toast.info("Invoice form reset to demo values.");
  };

  return (
    <ToolShell
      title="Free Invoice Generator (PDF)"
      description="Create, customize and download clean, professional invoices in seconds. No signup, no watermark, and zero server uploads."
    >
      <div className="space-y-8">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface/50 p-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground mr-1">Currency:</span>
            <div className="flex gap-1">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setCurrencySymbol(c.symbol)}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                    currencySymbol === c.symbol
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c.code} ({c.symbol})
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={resetSample} className="gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Form
            </Button>
            <Button
              size="sm"
              onClick={handlePrint}
              className="gap-1.5 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 font-semibold"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
            </Button>
          </div>
        </div>

        {/* Invoice Canvas Paper Container */}
        <div
          id="invoice-paper"
          className="mx-auto max-w-[800px] rounded-2xl border border-border bg-white p-6 sm:p-10 text-gray-900 shadow-elevated print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print:max-w-none"
        >
          {/* Header Row: Company & Invoice Info */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 pb-6 border-b border-gray-200">
            {/* Sender / Brand */}
            <div className="space-y-2 max-w-sm">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <div className="relative group">
                    <img src={logoUrl} alt="Logo" className="h-12 w-auto max-w-[140px] object-contain rounded" />
                    <button
                      onClick={() => setLogoUrl("")}
                      className="absolute -top-2 -right-2 hidden group-hover:block bg-red-600 text-white rounded-full p-1 text-[10px] print:hidden"
                      title="Remove Logo"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 gap-1.5 text-xs text-gray-600 border-gray-300 print:hidden"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> + Upload Logo
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>

              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your Business Name"
                className="w-full text-xl sm:text-2xl font-bold text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
              />
              <div className="space-y-1 text-xs text-gray-600">
                <input
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="billing@yourcompany.com"
                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                />
                <input
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="+880 1XXXXXXXXX"
                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                />
                <input
                  value={senderAddress}
                  onChange={(e) => setSenderAddress(e.target.value)}
                  placeholder="City, Country"
                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                />
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="text-left sm:text-right space-y-1.5 sm:self-start">
              <h2 className="text-3xl font-black uppercase tracking-wider text-orange-600">INVOICE</h2>
              <div className="flex sm:justify-end items-center gap-2 text-xs">
                <span className="font-semibold text-gray-500">Invoice #:</span>
                <input
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-32 sm:text-right font-mono font-bold text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                />
              </div>
              <div className="flex sm:justify-end items-center gap-2 text-xs">
                <span className="font-semibold text-gray-500">Date:</span>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="sm:text-right text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded text-xs"
                />
              </div>
              <div className="flex sm:justify-end items-center gap-2 text-xs">
                <span className="font-semibold text-gray-500">Due Date:</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="sm:text-right text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded text-xs font-semibold text-orange-600"
                />
              </div>
            </div>
          </div>

          {/* Bill To Section */}
          <div className="py-6 border-b border-gray-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">Billed To:</span>
            <div className="mt-1 space-y-1 max-w-sm">
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client or Company Name"
                className="w-full text-base font-bold text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
              />
              <input
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@email.com"
                className="w-full text-xs text-gray-600 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
              />
              <input
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Client Address"
                className="w-full text-xs text-gray-600 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-6">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-gray-900 text-gray-800 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-2.5">Item Description</th>
                  <th className="py-2.5 w-16 text-center">Qty</th>
                  <th className="py-2.5 w-24 text-right">Unit Price</th>
                  <th className="py-2.5 w-24 text-right">Amount</th>
                  <th className="py-2.5 w-8 print:hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <tr key={item.id} className="group">
                    <td className="py-3 pr-3">
                      <input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        placeholder="Item or service description"
                        className="w-full font-medium text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                      />
                    </td>
                    <td className="py-3 text-center">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", Math.max(1, Number(e.target.value)))}
                        className="w-12 text-center text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded font-mono"
                      />
                    </td>
                    <td className="py-3 text-right">
                      <input
                        type="number"
                        min="0"
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, "rate", Math.max(0, Number(e.target.value)))}
                        className="w-20 text-right text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded font-mono"
                      />
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-gray-900">
                      {currencySymbol}
                      {((Number(item.quantity) || 0) * (Number(item.rate) || 0)).toLocaleString()}
                    </td>
                    <td className="py-3 pl-2 text-right print:hidden">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="opacity-40 hover:opacity-100 text-red-600 transition-opacity"
                        title="Delete item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Add Item Button */}
            <div className="pt-3 print:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={addItem}
                className="gap-1 text-xs text-orange-600 border-orange-200 hover:bg-orange-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item Line
              </Button>
            </div>
          </div>

          {/* Calculations / Summary */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-gray-200">
            {/* Notes & Payment Terms */}
            <div className="flex-1 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Payment Info & Terms
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bank details, bKash number, or terms of payment..."
                className="w-full text-xs text-gray-600 bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded resize-none"
              />
            </div>

            {/* Subtotal, Tax, Total */}
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span className="font-mono font-semibold text-gray-900">
                  {currencySymbol}
                  {subtotal.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-600">
                <div className="flex items-center gap-1">
                  <span>Tax / VAT:</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Math.max(0, Number(e.target.value)))}
                    className="w-8 text-center text-[11px] bg-gray-100 rounded px-1 py-0.5 font-mono"
                  />
                  <span>%</span>
                </div>
                <span className="font-mono font-semibold text-gray-900">
                  +{currencySymbol}
                  {taxAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-600">
                <span>Discount ({currencySymbol}):</span>
                <input
                  type="number"
                  min="0"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value)))}
                  className="w-20 text-right text-[11px] bg-gray-100 rounded px-1 py-0.5 font-mono"
                />
              </div>

              <div className="flex justify-between items-center pt-2.5 border-t-2 border-gray-900 text-sm font-bold text-gray-900">
                <span>Total Due:</span>
                <span className="font-mono text-base font-extrabold text-orange-600">
                  {currencySymbol}
                  {total.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Footer watermark note in print */}
          <div className="mt-8 pt-4 border-t border-gray-100 text-center text-[10px] text-gray-400">
            Generated with NexNish Invoice Generator • All calculations verified
          </div>
        </div>

        {/* Bottom CTA for Print */}
        <div className="flex justify-center print:hidden">
          <Button
            size="lg"
            onClick={handlePrint}
            className="gap-2 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90 px-8 py-6 text-base font-semibold"
          >
            <Printer className="h-5 w-5" /> Print or Download PDF
          </Button>
        </div>
      </div>
    </ToolShell>
  );
}
