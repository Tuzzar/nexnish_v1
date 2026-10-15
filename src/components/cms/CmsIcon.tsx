import { getIcon } from "@/lib/cms/icons";

/** Renders an icon stored by key in CMS content. */
export function CmsIcon({ name, className }: { name: string | undefined; className?: string }) {
  const Icon = getIcon(name);
  return <Icon className={className} />;
}
