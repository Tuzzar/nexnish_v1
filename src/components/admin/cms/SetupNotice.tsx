import { Database } from "lucide-react";

/** Shown when the CMS table / media bucket hasn't been created in Supabase yet. */
export function SetupNotice() {
  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-5 text-sm">
      <p className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
        <Database className="h-4 w-4" /> One-time setup needed
      </p>
      <p className="mt-2 text-muted-foreground">
        The site is showing its built-in content. To edit it from here, open Supabase → SQL Editor
        and run the file{" "}
        <code className="rounded bg-muted px-1 text-xs">
          supabase/migrations/20261015120000_cms.sql
        </code>{" "}
        once. Then reload this page.
      </p>
    </div>
  );
}
