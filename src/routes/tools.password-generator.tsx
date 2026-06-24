import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/tools/password-generator")({
  head: () => ({
    meta: [
      { title: "Password Generator — NexNish" },
      { name: "description", content: "Generate strong, secure passwords with custom options." },
    ],
  }),
  component: PasswordGen,
});

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUM = "0123456789";
const SYM = "!@#$%^&*()-_=+[]{};:,.<>?";

function randomFrom(chars: string) {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return chars[arr[0] % chars.length];
}

function PasswordGen() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [num, setNum] = useState(true);
  const [sym, setSym] = useState(true);
  const [pw, setPw] = useState("");

  const generate = useCallback(() => {
    let pool = LOWER;
    if (upper) pool += UPPER;
    if (num) pool += NUM;
    if (sym) pool += SYM;
    let out = "";
    for (let i = 0; i < length; i++) out += randomFrom(pool);
    setPw(out);
  }, [length, upper, num, sym]);

  useEffect(() => {
    generate();
  }, [generate]);

  const copy = () => {
    navigator.clipboard.writeText(pw);
    toast.success("Password copied!");
  };

  return (
    <ToolShell title="Password Generator" description="Generate strong, secure passwords with custom options.">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-3">
        <code className="flex-1 truncate font-mono text-base sm:text-lg">{pw}</code>
        <Button size="icon" variant="ghost" onClick={generate} aria-label="Regenerate">
          <RefreshCw />
        </Button>
        <Button size="icon" variant="ghost" onClick={copy} aria-label="Copy">
          <Copy />
        </Button>
      </div>

      <div className="mt-8 space-y-6">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <Label>Length</Label>
            <span className="font-mono text-sm text-primary">{length}</span>
          </div>
          <Slider value={[length]} onValueChange={([v]) => setLength(v)} min={6} max={64} step={1} />
        </div>
        <Toggle label="Uppercase (A–Z)" checked={upper} onChange={setUpper} />
        <Toggle label="Numbers (0–9)" checked={num} onChange={setNum} />
        <Toggle label="Symbols (!@#…)" checked={sym} onChange={setSym} />
      </div>
    </ToolShell>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <Label>{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
