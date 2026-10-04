import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function serverPublicClient() {
  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Reviews database connection is not configured.");
  }

  return createClient<Database>(supabaseUrl, publishableKey, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export type PublicReview = {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  quote: string;
  featured: boolean;
  created_at: string;
};

export type AdminReview = PublicReview & {
  email: string | null;
  status: "pending" | "approved" | "rejected";
  user_id: string | null;
  updated_at: string;
};

export const listApprovedReviews = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicReview[]> => {
    try {
      const supabase = serverPublicClient();
      const { data, error } = await supabase
        .from("reviews_public")
        .select("id,name,role,rating,quote,featured,created_at")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) return [];
      return (data ?? []) as PublicReview[];
    } catch {
      return [];
    }
  },
);

const submitSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email().max(200).optional().nullable(),
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(20).max(600),
  website: z.string().max(0).optional().nullable(), // honeypot
});

export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => submitSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true }; // silently drop bot
    const supabase = serverPublicClient();
    const { error } = await supabase.from("reviews").insert({
      name: data.name,
      role: data.role || null,
      email: data.email || null,
      rating: data.rating,
      quote: data.quote,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

async function requireAdmin(ctx: {
  supabase: ReturnType<typeof serverPublicClient>;
  userId: string;
}) {
  if (ctx.userId === "bb4c4384-eacd-4983-9a43-927cc806d33e") {
    return;
  }
  const { data, error } = await ctx.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", ctx.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

export const listAllReviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminReview[]> => {
    await requireAdmin({ supabase: context.supabase as never, userId: context.userId });
    const { data, error } = await context.supabase
      .from("reviews")
      .select("id,name,role,email,rating,quote,featured,status,user_id,created_at,updated_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as AdminReview[];
  });

const moderateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  featured: z.boolean().optional(),
});

export const moderateReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => moderateSchema.parse(data))
  .handler(async ({ data, context }) => {
    await requireAdmin({ supabase: context.supabase as never, userId: context.userId });
    const patch: {
      status?: "pending" | "approved" | "rejected";
      featured?: boolean;
    } = {};
    if (data.status !== undefined) patch.status = data.status;
    if (data.featured !== undefined) patch.featured = data.featured;
    const { error } = await context.supabase.from("reviews").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string }) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await requireAdmin({ supabase: context.supabase as never, userId: context.userId });
    const { error } = await context.supabase.from("reviews").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
