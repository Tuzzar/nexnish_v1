import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Save,
  Trash2,
  Pencil,
  LogOut,
  Eye,
  EyeOff,
  ShieldAlert,
} from "lucide-react";
import { BLOG_ICON_KEYS } from "@/lib/blog-icons";

import { BLOG_CATEGORIES, estimateReadTime } from "@/lib/blog";

type Post = Database["public"]["Tables"]["blog_posts"]["Row"];

const CATEGORIES = BLOG_CATEGORIES.map((c) => c.key);
const COVERS = [
  "from-fuchsia-500/30 to-violet-500/10",
  "from-emerald-500/30 to-teal-500/10",
  "from-rose-500/30 to-pink-500/10",
  "from-sky-500/30 to-blue-500/10",
  "from-amber-500/30 to-orange-500/10",
  "from-orange-500/30 to-amber-500/10",
  "from-indigo-500/30 to-blue-500/10",
  "from-emerald-500/30 to-green-500/10",
];

export const Route = createFileRoute("/_authenticated/admin/blog")({
  head: () => ({
    meta: [{ title: "Admin · Blog — NexNish" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminBlog,
});

const emptyDraft = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  category: "Business",
  author: "NexNish Team",
  read_time: "5 min read",
  cover_color: COVERS[3],
  icon_key: "cpu",
  featured: false,
  published: false,
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function AdminBlog() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Post | typeof emptyDraft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        navigate({ to: "/admin" });
        return;
      }
      const isSuperAdminEmail =
        userData.user.email?.toLowerCase() === "ibrahimkholilullah321@gmail.com";
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(isSuperAdminEmail || !!roleRow);
    })();
  }, [navigate]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setPosts(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) loadPosts();
  }, [isAdmin, loadPosts]);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  async function saveDraft() {
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        slug: editing.slug || slugify(editing.title),
        title: editing.title,
        excerpt: editing.excerpt,
        content: editing.content,
        category: editing.category,
        author: editing.author,
        read_time: editing.read_time,
        cover_color: editing.cover_color,
        icon_key: editing.icon_key,
        featured: editing.featured,
        published: editing.published,
        published_at:
          editing.published && !("published_at" in editing && editing.published_at)
            ? new Date().toISOString()
            : "published_at" in editing
              ? editing.published_at
              : null,
      };

      if ("id" in editing && editing.id) {
        const { error } = await supabase.from("blog_posts").update(payload).eq("id", editing.id);
        if (error) throw error;
        toast.success("Post updated");
      } else {
        const { error } = await supabase.from("blog_posts").insert(payload);
        if (error) throw error;
        toast.success("Post created");
      }
      setEditing(null);
      await loadPosts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(p: Post) {
    const { error } = await supabase
      .from("blog_posts")
      .update({
        published: !p.published,
        published_at: !p.published ? new Date().toISOString() : p.published_at,
      })
      .eq("id", p.id);
    if (error) toast.error(error.message);
    else {
      toast.success(!p.published ? "Published" : "Unpublished");
      loadPosts();
    }
  }

  async function deletePost(p: Post) {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id", p.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      loadPosts();
    }
  }

  if (isAdmin === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account is signed in but doesn't have admin permissions. Ask the site owner to grant
          the <code className="rounded bg-muted px-1 text-xs">admin</code> role to your user in the
          backend.
        </p>
        <button
          onClick={signOut}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/40"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Blog admin</h1>
          <p className="text-sm text-muted-foreground">Create, edit and publish posts.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditing({ ...emptyDraft })}
            className="inline-flex items-center gap-1.5 rounded-full bg-[image:var(--gradient-sunset)] px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elevated"
          >
            <Plus className="h-4 w-4" /> New post
          </button>
          <button
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/40"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">No posts yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-muted-foreground">/{p.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                  <td className="px-4 py-3">
                    {p.published ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-500">
                        <Eye className="h-3 w-3" /> Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                        <EyeOff className="h-3 w-3" /> Draft
                      </span>
                    )}
                    {p.featured && (
                      <span className="ml-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => togglePublish(p)}
                        className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        title={p.published ? "Unpublish" : "Publish"}
                      >
                        {p.published ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => setEditing(p)}
                        className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deletePost(p)}
                        className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-destructive/60 hover:text-destructive"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-6">
        <Link to="/blog" className="text-sm text-primary hover:underline">
          → View live blog
        </Link>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl font-bold">
              {"id" in editing && editing.id ? "Edit post" : "New post"}
            </h2>
            <div className="mt-5 grid gap-4">
              <Field label="Title">
                <input
                  className="input"
                  value={editing.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditing((prev) => {
                      if (!prev) return prev;
                      const isNew = !("id" in prev) || !prev.id;
                      return {
                        ...prev,
                        title,
                        slug: isNew && !prev.slug ? slugify(title) : prev.slug,
                      };
                    });
                  }}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Slug">
                  <input
                    className="input"
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, slug: slugify(e.target.value) } : prev,
                      )
                    }
                  />
                </Field>
                <Field label="Category">
                  <select
                    className="input"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, category: e.target.value } : prev))
                    }
                  >
                    {(CATEGORIES.includes(editing.category)
                      ? CATEGORIES
                      : [editing.category, ...CATEGORIES]
                    ).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Excerpt">
                <textarea
                  className="input min-h-[80px]"
                  value={editing.excerpt}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                  }
                />
              </Field>
              <Field label="Content (Markdown)">
                <textarea
                  className="input min-h-[240px] font-mono text-xs"
                  value={editing.content}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, content: e.target.value } : prev))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Author">
                  <input
                    className="input"
                    value={editing.author}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, author: e.target.value } : prev))
                    }
                  />
                </Field>
                <Field label="Read time">
                  <div className="flex gap-2">
                    <input
                      className="input"
                      value={editing.read_time}
                      onChange={(e) =>
                        setEditing((prev) => (prev ? { ...prev, read_time: e.target.value } : prev))
                      }
                    />
                    <button
                      type="button"
                      title="Calculate from content (~200 words/min)"
                      onClick={() =>
                        setEditing((prev) =>
                          prev ? { ...prev, read_time: estimateReadTime(prev.content) } : prev,
                        )
                      }
                      className="shrink-0 rounded-md border border-border px-2 text-xs font-semibold hover:border-primary"
                    >
                      Auto
                    </button>
                  </div>
                </Field>
                <Field label="Icon">
                  <select
                    className="input"
                    value={editing.icon_key}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, icon_key: e.target.value } : prev))
                    }
                  >
                    {BLOG_ICON_KEYS.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Cover gradient">
                <div className="grid grid-cols-4 gap-2">
                  {COVERS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setEditing((prev) => (prev ? { ...prev, cover_color: c } : prev))
                      }
                      className={`h-10 rounded-lg bg-gradient-to-br ${c} ${
                        editing.cover_color === c ? "ring-2 ring-primary" : ""
                      }`}
                    />
                  ))}
                </div>
              </Field>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, featured: e.target.checked } : prev))
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, published: e.target.checked } : prev))
                    }
                  />
                  Published
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/40"
              >
                Cancel
              </button>
              <button
                onClick={saveDraft}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated disabled:opacity-70"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
