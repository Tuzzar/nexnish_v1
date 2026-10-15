import { useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { FieldsForm } from "@/components/admin/cms/FieldInput";
import { SetupNotice } from "@/components/admin/cms/SetupNotice";
import { Button } from "@/components/ui/button";
import {
  CmsSetupError,
  cmsRetry,
  loadSettings,
  refreshPublicContent,
  saveSettings,
} from "@/lib/cms/admin";
import { normalize, validate, type CmsData, type SettingsDef } from "@/lib/cms/types";

/** Form for one settings block: loads the stored row (or built-in defaults) and saves it. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function SettingsEditor({ def }: { def: SettingsDef<any> }) {
  const qc = useQueryClient();
  const router = useRouter();
  const queryKey = ["admin", "cms", "settings", def.key];
  const {
    data: row,
    isLoading,
    error,
  } = useQuery({ queryKey, queryFn: () => loadSettings(def), retry: cmsRetry });
  const [form, setForm] = useState<CmsData | null>(null);

  // Initialise the form once the stored row (or the built-in defaults) is known.
  useEffect(() => {
    if (!isLoading && form === null) {
      setForm(normalize(def.fields, (row?.data as CmsData) ?? null, def.defaults()));
    }
  }, [isLoading, row, def, form]);

  const save = useMutation({
    mutationFn: async () => {
      const data = normalize(def.fields, form ?? {}, {});
      const problem = validate(def.fields, data);
      if (problem) throw new Error(problem);
      await saveSettings(def, data);
    },
    onSuccess: async () => {
      toast.success(`${def.label} saved`);
      await qc.invalidateQueries({ queryKey });
      await refreshPublicContent(qc, router);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to save"),
  });

  if (error instanceof CmsSetupError) return <SetupNotice />;

  return (
    <section className="rounded-xl border border-border bg-background p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="font-semibold">{def.label}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{def.description}</p>
        {!isLoading && !row && (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
            Showing the site's built-in values — save once to store them here.
          </p>
        )}
      </div>
      {!!error && !(error instanceof CmsSetupError) && (
        <p className="mb-4 text-sm text-red-600">
          {error instanceof Error ? error.message : String(error)}
        </p>
      )}
      {isLoading || !form ? (
        <div className="grid min-h-40 place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <FieldsForm fields={def.fields} value={form} onChange={setForm} />
          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button
              variant="ghost"
              onClick={() => {
                setForm(def.defaults());
                toast.info("Built-in values restored — press Save to keep them.");
              }}
            >
              <RotateCcw /> Reset to built-in
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save changes
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
