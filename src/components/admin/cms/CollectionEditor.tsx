import { useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  DownloadCloud,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/AdminShell";
import { FieldsForm } from "@/components/admin/cms/FieldInput";
import { SetupNotice } from "@/components/admin/cms/SetupNotice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CmsSetupError,
  cmsRetry,
  refreshPublicContent,
  cmsKey,
  deleteEntry,
  importDefaults,
  listEntries,
  reorderEntries,
  saveEntry,
  setPublished,
  type CmsEntry,
} from "@/lib/cms/admin";
import { normalize, slugify, validate, type CmsData, type CollectionDef } from "@/lib/cms/types";

type Draft = { id?: string; slug: string; published: boolean; data: CmsData; slugTouched: boolean };

/** List + editor for one CMS collection (products, services …), driven entirely by its field definitions. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CollectionEditor({ def }: { def: CollectionDef<any> }) {
  const qc = useQueryClient();
  const router = useRouter();
  const queryKey = cmsKey(def.key);
  const {
    data: entries = [],
    isLoading,
    error,
  } = useQuery({ queryKey, queryFn: () => listEntries(def.key), retry: cmsRetry });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [query, setQuery] = useState("");

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey });
    await refreshPublicContent(qc, router); // public pages pick up the change
  };
  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Something went wrong");

  const importMut = useMutation({
    mutationFn: () => importDefaults(def),
    onSuccess: async (n) => {
      toast.success(`Imported ${n} ${def.label.toLowerCase()} — you can edit them now.`);
      await refresh();
    },
    onError: fail,
  });

  const saveMut = useMutation({
    mutationFn: async (d: Draft) => {
      const data = normalize(def.fields, d.data, {});
      const problem = validate(def.fields, data);
      if (problem) throw new Error(problem);
      const slug = slugify(d.slug);
      if (!slug) throw new Error("Slug is required (letters, numbers and dashes).");
      return saveEntry({
        id: d.id,
        collection: def.key,
        slug,
        data,
        published: d.published,
        ...(d.id ? {} : { sort_order: entries.length }),
      });
    },
    onSuccess: async () => {
      toast.success(`${def.singular} saved`);
      setDraft(null);
      await refresh();
    },
    onError: fail,
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteEntry(id),
    onSuccess: async () => {
      toast.success(`${def.singular} deleted`);
      await refresh();
    },
    onError: fail,
  });

  const publishMut = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      setPublished(id, published),
    onSuccess: refresh,
    onError: fail,
  });

  const reorderMut = useMutation({
    mutationFn: (ids: string[]) => reorderEntries(ids),
    onSuccess: refresh,
    onError: fail,
  });

  const move = (index: number, to: number) => {
    const ids = entries.map((e) => e.id);
    const [id] = ids.splice(index, 1);
    ids.splice(to, 0, id);
    reorderMut.mutate(ids);
  };

  const openNew = () =>
    setDraft({
      slug: "",
      published: true,
      data: normalize(def.fields, {}, {}),
      slugTouched: false,
    });
  const openEdit = (e: CmsEntry) =>
    setDraft({
      id: e.id,
      slug: e.slug,
      published: e.published,
      data: normalize(def.fields, e.data as CmsData, {}),
      slugTouched: true,
    });

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      entries
        .map((e, index) => ({ e, index }))
        .filter(
          ({ e }) => !q || JSON.stringify(e.data).toLowerCase().includes(q) || e.slug.includes(q),
        ),
    [entries, q],
  );

  if (error instanceof CmsSetupError) {
    return (
      <div>
        <PageHeader title={def.label} description={def.description} />
        <SetupNotice />
      </div>
    );
  }

  const defaults = def.defaults();
  const usingBuiltIn = !isLoading && entries.length === 0;

  return (
    <div>
      <PageHeader
        title={def.label}
        description={def.description}
        actions={
          def.allowCreate !== false && (
            <Button onClick={openNew}>
              <Plus /> New {def.singular.toLowerCase()}
            </Button>
          )
        }
      />

      {usingBuiltIn && defaults.length > 0 && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p className="font-semibold">
              The site is showing its built-in {def.label.toLowerCase()}.
            </p>
            <p className="text-muted-foreground">
              Import them once ({defaults.length} items) to edit, reorder or hide them here.
            </p>
          </div>
          <Button onClick={() => importMut.mutate()} disabled={importMut.isPending}>
            {importMut.isPending ? <Loader2 className="animate-spin" /> : <DownloadCloud />} Import
            current content
          </Button>
        </div>
      )}

      {entries.length > 5 && (
        <div className="relative mb-4 w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${def.label.toLowerCase()}…`}
            className="pl-9"
          />
        </div>
      )}

      {isLoading ? (
        <div className="grid min-h-[30vh] place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <p className="text-sm text-red-600">
          {error instanceof Error ? error.message : String(error)}
        </p>
      ) : entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-background py-14 text-center text-sm text-muted-foreground">
          No {def.label.toLowerCase()} in the database yet.
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
          {visible.map(({ e, index }) => {
            const data = e.data as CmsData;
            const title = String(data[def.titleField] ?? e.slug);
            const subtitle = def.subtitleField ? String(data[def.subtitleField] ?? "") : "";
            const image = def.imageField ? String(data[def.imageField] ?? "") : "";
            return (
              <li key={e.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                <div className="hidden flex-col sm:flex">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    disabled={index === 0 || reorderMut.isPending || !!q}
                    onClick={() => move(index, index - 1)}
                    aria-label="Move up"
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    disabled={index === entries.length - 1 || reorderMut.isPending || !!q}
                    onClick={() => move(index, index + 1)}
                    aria-label="Move down"
                  >
                    <ArrowDown />
                  </Button>
                </div>
                {def.imageField && (
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
                    {image && (
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(e)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="flex items-center gap-2 truncate text-sm font-medium">
                    {title}
                    {!e.published && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        Hidden
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {subtitle || `/${e.slug}`}
                  </p>
                </button>
                <div className="flex shrink-0 gap-0.5">
                  {def.viewPath && e.published && (
                    <Button size="icon" variant="ghost" asChild>
                      <a
                        href={def.viewPath(e.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View on site"
                      >
                        <ExternalLink />
                      </a>
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => publishMut.mutate({ id: e.id, published: !e.published })}
                    aria-label={e.published ? "Hide from site" : "Show on site"}
                    title={e.published ? "Hide from site" : "Show on site"}
                  >
                    {e.published ? <Eye /> : <EyeOff />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(e)} aria-label="Edit">
                    <Pencil />
                  </Button>
                  {def.allowDelete !== false && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        confirm(`Delete "${title}"? This can't be undone.`) &&
                        deleteMut.mutate(e.id)
                      }
                      aria-label="Delete"
                    >
                      <Trash2 className="text-red-600" />
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {draft && (
        <Dialog open onOpenChange={(o) => !o && setDraft(null)}>
          <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>
                {draft.id
                  ? `Edit ${def.singular.toLowerCase()}`
                  : `New ${def.singular.toLowerCase()}`}
              </DialogTitle>
              <DialogDescription>
                Changes go live on the site as soon as you save.
              </DialogDescription>
            </DialogHeader>
            <FieldsForm
              fields={def.fields}
              value={draft.data}
              onChange={(data) =>
                setDraft(
                  (d) =>
                    d && {
                      ...d,
                      data,
                      // Auto-fill the slug from the title for new items until it's edited by hand.
                      slug: d.slugTouched ? d.slug : slugify(String(data[def.titleField] ?? "")),
                    },
                )
              }
            />
            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cms-slug">URL slug</Label>
                <Input
                  id="cms-slug"
                  readOnly={def.allowCreate === false}
                  className={def.allowCreate === false ? "bg-muted/40" : undefined}
                  value={draft.slug}
                  onChange={(e) =>
                    setDraft((d) => d && { ...d, slug: e.target.value, slugTouched: true })
                  }
                  onBlur={() => setDraft((d) => d && { ...d, slug: slugify(d.slug) })}
                />
                {draft.id && def.viewPath && (
                  <p className="text-[11px] text-muted-foreground">
                    Changing the slug changes the page URL.
                  </p>
                )}
              </div>
              <label className="flex items-center gap-2.5 self-end rounded-lg border border-border px-3 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={draft.published}
                  onChange={(e) => setDraft((d) => d && { ...d, published: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                <span className="font-medium">Visible on site</span>
              </label>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button onClick={() => saveMut.mutate(draft)} disabled={saveMut.isPending}>
                {saveMut.isPending && <Loader2 className="animate-spin" />} Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
