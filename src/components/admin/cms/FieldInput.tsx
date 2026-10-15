import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ICONS, getIcon } from "@/lib/cms/icons";
import { uploadImage } from "@/lib/cms/admin";
import type { CmsData, Field } from "@/lib/cms/types";

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

/** Renders a full form for a field list. Values are kept in a plain object keyed by field name. */
export function FieldsForm({
  fields,
  value,
  onChange,
  idPrefix = "f-",
}: {
  fields: Field[];
  value: CmsData;
  onChange: (next: CmsData) => void;
  /** Keeps input ids unique when forms are nested (e.g. one form per FAQ item). */
  idPrefix?: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
          <FieldInput
            idPrefix={idPrefix}
            field={f}
            value={value[f.name]}
            onChange={(v) => onChange({ ...value, [f.name]: v })}
          />
        </div>
      ))}
    </div>
  );
}

export function FieldInput({
  field,
  value,
  onChange,
  idPrefix = "f-",
}: {
  field: Field;
  value: unknown;
  onChange: (v: unknown) => void;
  idPrefix?: string;
}) {
  const id = `${idPrefix}${field.name}`;
  const label = (
    <Label htmlFor={id}>
      {field.label}
      {field.required && <span className="text-red-500"> *</span>}
    </Label>
  );
  const help = field.help && <p className="text-[11px] text-muted-foreground">{field.help}</p>;
  const str = typeof value === "string" ? value : value == null ? "" : String(value);

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
    case "markdown":
      control = (
        <Textarea
          id={id}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={field.type === "markdown" ? "min-h-56 font-mono text-xs" : "min-h-24"}
        />
      );
      break;
    case "number":
      control = (
        <Input
          id={id}
          type="number"
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          placeholder={field.placeholder}
        />
      );
      break;
    case "boolean":
      return (
        <label className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm">
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span className="font-medium">{field.label}</span>
          {field.help && <span className="text-xs text-muted-foreground">— {field.help}</span>}
        </label>
      );
    case "select":
      control = (
        <select
          id={id}
          className={selectClass}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        >
          {(field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "icon":
      control = <IconPicker id={id} value={str} onChange={onChange} />;
      break;
    case "image":
      control = <ImageInput id={id} value={str} onChange={onChange} />;
      break;
    case "list":
      control = (
        <ListInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
      );
      break;
    case "objects":
      control = (
        <ObjectsInput
          idPrefix={`${id}-`}
          fields={field.fields ?? []}
          value={Array.isArray(value) ? (value as CmsData[]) : []}
          onChange={onChange}
        />
      );
      break;
    default:
      control = (
        <Input
          id={id}
          type={field.type === "email" ? "email" : field.type === "url" ? "url" : "text"}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      );
  }

  return (
    <div className="space-y-1.5">
      {label}
      {control}
      {help}
    </div>
  );
}

function IconPicker({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const Current = getIcon(value);
  return (
    <div className="flex items-center gap-2">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-border bg-muted/40">
        <Current className="h-4 w-4" />
      </div>
      <select
        id={id}
        className={selectClass}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">— Default —</option>
        {Object.keys(ICONS).map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>
    </div>
  );
}

function ImageInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file));
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex items-start gap-3">
      <div className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted/40">
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or upload"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} Upload
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
              <X /> Remove
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ListInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="flex gap-1.5">
          <Input
            value={item}
            onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))}
          />
          <RowButtons
            index={i}
            length={value.length}
            onMove={(to) => onChange(move(value, i, to))}
            onRemove={() => onChange(value.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, ""])}>
        <Plus /> Add item
      </Button>
    </div>
  );
}

function ObjectsInput({
  fields,
  value,
  onChange,
  idPrefix,
}: {
  idPrefix: string;
  fields: Field[];
  value: CmsData[];
  onChange: (v: CmsData[]) => void;
}) {
  return (
    <div className="space-y-3">
      {value.map((item, i) => (
        <div key={i} className="rounded-lg border border-border bg-muted/20 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">#{i + 1}</span>
            <RowButtons
              index={i}
              length={value.length}
              onMove={(to) => onChange(move(value, i, to))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
          <FieldsForm
            idPrefix={`${idPrefix}${i}-`}
            fields={fields}
            value={item}
            onChange={(next) => onChange(value.map((v, j) => (j === i ? next : v)))}
          />
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, {}])}>
        <Plus /> Add
      </Button>
    </div>
  );
}

function RowButtons({
  index,
  length,
  onMove,
  onRemove,
}: {
  index: number;
  length: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 gap-0.5">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label="Move up"
      >
        <ArrowUp />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={index === length - 1}
        onClick={() => onMove(index + 1)}
        aria-label="Move down"
      >
        <ArrowDown />
      </Button>
      <Button type="button" size="icon" variant="ghost" onClick={onRemove} aria-label="Remove">
        <Trash2 className="text-red-600" />
      </Button>
    </div>
  );
}
