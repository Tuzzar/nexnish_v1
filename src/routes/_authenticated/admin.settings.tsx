import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/cms/SettingsEditor";
import { SETTINGS_DEFS } from "@/lib/cms/registry";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({
    meta: [{ title: "Settings — NexNish Admin" }, { name: "robots", content: "noindex" }],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [active, setActive] = useState(SETTINGS_DEFS[0].key);
  const def = SETTINGS_DEFS.find((d) => d.key === active) ?? SETTINGS_DEFS[0];

  return (
    <div>
      <PageHeader
        title="Settings & page content"
        description="Contact details, site text (EN/বাংলা), About page, estimator and legal pages."
      />
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto lg:flex-col">
          {SETTINGS_DEFS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setActive(d.key)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                d.key === active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {d.label}
            </button>
          ))}
        </nav>
        <SettingsEditor key={def.key} def={def} />
      </div>
    </div>
  );
}
