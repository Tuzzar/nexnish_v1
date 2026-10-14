import { createFileRoute, notFound } from "@tanstack/react-router";
import { CollectionEditor } from "@/components/admin/cms/CollectionEditor";
import { getCollectionDef } from "@/lib/cms/registry";

export const Route = createFileRoute("/_authenticated/admin/content/$collection")({
  beforeLoad: ({ params }) => {
    if (!getCollectionDef(params.collection)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      { title: `${getCollectionDef(params.collection)?.label ?? "Content"} — NexNish Admin` },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <p className="py-20 text-center text-sm text-muted-foreground">
      This content type doesn't exist.
    </p>
  ),
  component: ContentPage,
});

function ContentPage() {
  const { collection } = Route.useParams();
  const def = getCollectionDef(collection)!;
  // Re-mount per collection so editor state never leaks between content types.
  return <CollectionEditor key={def.key} def={def} />;
}
