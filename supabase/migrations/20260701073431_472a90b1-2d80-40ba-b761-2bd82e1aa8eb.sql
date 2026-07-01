
-- 1. Roles system (standard pattern)
CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 2. Blog posts table
CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL DEFAULT '',
  category text NOT NULL,
  author text NOT NULL DEFAULT 'NexNish Team',
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  read_time text NOT NULL DEFAULT '5 min',
  cover_color text NOT NULL DEFAULT 'from-sky-500/30 to-blue-500/10',
  icon_key text NOT NULL DEFAULT 'star',
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX blog_posts_published_idx ON public.blog_posts (published, published_at DESC);
CREATE INDEX blog_posts_category_idx ON public.blog_posts (category);

GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Public can read published posts only
CREATE POLICY "Anyone can view published posts"
  ON public.blog_posts FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- Admins can view all (including drafts)
CREATE POLICY "Admins can view all posts"
  ON public.blog_posts FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert posts"
  ON public.blog_posts FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update posts"
  ON public.blog_posts FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete posts"
  ON public.blog_posts FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER blog_posts_set_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 3. Seed existing static posts as published
INSERT INTO public.blog_posts (slug, title, excerpt, content, category, author, read_time, cover_color, icon_key, featured, published, published_at) VALUES
('ai-features-without-hype', 'Building useful AI features without the hype', 'How to add real value with AI in your product — from prompts to RAG — without falling for the trends.', '# Building useful AI features without the hype

Real value with AI comes from solving specific user problems, not chasing trends.', 'AI', 'NexNish Team', '6 min', 'from-fuchsia-500/30 to-violet-500/10', 'bot', true, true, '2026-06-18'),
('14-day-product-playbook', 'From idea to launch — the 14-day product playbook', 'A day-by-day breakdown of how solo builders ship a polished product in two weeks without burning out.', '# The 14-day product playbook

Ship focused, ship small, ship consistently.', 'Business', 'Nishan', '9 min', 'from-emerald-500/30 to-teal-500/10', 'trending-up', true, true, '2026-06-12'),
('seo-basics-2026', 'SEO basics that still move the needle in 2026', 'Forget the gimmicks. These fundamentals still drive organic traffic for modern websites.', '# SEO basics 2026

Content, structure, and speed still win.', 'Marketing', 'NexNish Team', '7 min', 'from-rose-500/30 to-pink-500/10', 'megaphone', false, true, '2026-06-03'),
('react-19-server-components', 'React 19 Server Components — what changed', 'A practical look at React Server Components and when you should actually use them.', '# React 19 RSC

Server components change how you think about data fetching.', 'Tech', 'Nishan', '8 min', 'from-sky-500/30 to-blue-500/10', 'cpu', false, true, '2026-05-26'),
('tailwind-v4-tour', 'A guided tour of Tailwind v4', 'Native CSS variables, zero config and Lightning-fast builds — what''s new in Tailwind 4.', '# Tailwind v4

Zero-config, lightning fast, CSS-native.', 'Tutorials', 'NexNish Team', '5 min', 'from-amber-500/30 to-orange-500/10', 'graduation-cap', false, true, '2026-05-20'),
('best-ai-coding-tools', 'The best AI coding tools we use every day', 'An honest review of AI tools that actually save us time as a small product team.', '# Best AI coding tools

Our daily-driver stack for shipping faster.', 'Reviews', 'Nishan', '10 min', 'from-orange-500/30 to-amber-500/10', 'star', false, true, '2026-05-10'),
('supabase-rls-patterns', 'Supabase RLS patterns that scale', 'Battle-tested row level security patterns for multi-tenant SaaS on Supabase.', '# RLS patterns

Design your policies before your tables.', 'Tech', 'NexNish Team', '11 min', 'from-indigo-500/30 to-blue-500/10', 'cpu', false, true, '2026-04-28'),
('first-1000-customers', 'How we got our first 1,000 customers', 'A no-fluff breakdown of the channels, content and tactics that actually worked for us.', '# First 1,000 customers

Distribution beats perfection.', 'Business', 'Nishan', '8 min', 'from-emerald-500/30 to-green-500/10', 'trending-up', false, true, '2026-04-15');
