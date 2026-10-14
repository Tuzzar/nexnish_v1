import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const ADMIN_SESSION_KEY = ["admin", "session"] as const;

/** Current signed-in user and whether they hold the `admin` role (the same check RLS uses). */
export function useAdminSession() {
  return useQuery({
    queryKey: ADMIN_SESSION_KEY,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return { user: null, isAdmin: false };
      const { data: role } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      return { user, isAdmin: !!role };
    },
  });
}

/** Content counts for the sidebar badges and the overview page. */
export function useAdminBadges(enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "badges"],
    enabled,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const [reviews, drafts, published] = await Promise.all([
        supabase
          .from("reviews")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase
          .from("blog_posts")
          .select("id", { count: "exact", head: true })
          .eq("published", false),
        supabase
          .from("blog_posts")
          .select("id", { count: "exact", head: true })
          .eq("published", true),
      ]);
      return {
        pendingReviews: reviews.count ?? 0,
        draftPosts: drafts.count ?? 0,
        publishedPosts: published.count ?? 0,
      };
    },
  });
}
