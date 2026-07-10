import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function serverPublicClient() {
  const supabaseUrl = process.env.SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL;
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Blog database connection is not configured for this deployment.");
  }

  return createClient<Database>(
    supabaseUrl,
    publishableKey,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

export type PublicPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  read_time: string;
  cover_color: string;
  icon_key: string;
  featured: boolean;
  published_at: string | null;
};

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPost[]> => {
    const supabase = serverPublicClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title,excerpt,content,category,author,read_time,cover_color,icon_key,featured,published_at",
      )
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
);

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<PublicPost | null> => {
    const supabase = serverPublicClient();
    const { data: post, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title,excerpt,content,category,author,read_time,cover_color,icon_key,featured,published_at",
      )
      .eq("published", true)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return post;
  });
