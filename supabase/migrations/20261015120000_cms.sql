-- NexNish CMS: admin-editable site content, media uploads, and admin inbox access.
-- Safe to run more than once.

-- 1. Generic content table -----------------------------------------------------------
-- One row per item (a product, a service, a FAQ entry, a settings block …).
-- `collection` groups rows; `data` holds the fields defined in src/lib/cms/schema.ts.
CREATE TABLE IF NOT EXISTS public.cms_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection text NOT NULL CHECK (collection ~ '^[a-z0-9_]{1,40}$'),
  slug text NOT NULL CHECK (length(slug) BETWEEN 1 AND 120),
  data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(data) = 'object'),
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collection, slug)
);

CREATE INDEX IF NOT EXISTS cms_entries_collection_idx
  ON public.cms_entries (collection, sort_order);

DROP TRIGGER IF EXISTS cms_entries_set_updated_at ON public.cms_entries;
CREATE TRIGGER cms_entries_set_updated_at
  BEFORE UPDATE ON public.cms_entries
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

GRANT SELECT ON public.cms_entries TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.cms_entries TO authenticated;
GRANT ALL ON public.cms_entries TO service_role;

ALTER TABLE public.cms_entries ENABLE ROW LEVEL SECURITY;

-- Visitors only see published rows. (has_role() is not executable by anon, so the
-- admin check lives in a separate policy for signed-in users.)
DROP POLICY IF EXISTS "Anyone can read published content" ON public.cms_entries;
CREATE POLICY "Anyone can read published content" ON public.cms_entries
  FOR SELECT TO anon, authenticated
  USING (published);

DROP POLICY IF EXISTS "Admins manage content" ON public.cms_entries;
CREATE POLICY "Admins manage content" ON public.cms_entries
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Media bucket (public images: product covers, portfolio screenshots …) ----------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media', 'media', true, 5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
  SET public = true,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view media" ON storage.objects;
CREATE POLICY "Public can view media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Admins upload media" ON storage.objects;
CREATE POLICY "Admins upload media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins update media" ON storage.objects;
CREATE POLICY "Admins update media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins delete media" ON storage.objects;
CREATE POLICY "Admins delete media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));

-- 3. Admin inbox: let admins read/delete contact messages and newsletter subscribers --
GRANT SELECT, DELETE ON public.contact_submissions TO authenticated;
GRANT SELECT, DELETE ON public.newsletter_subscribers TO authenticated;

DROP POLICY IF EXISTS "Admins read contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins read contact submissions" ON public.contact_submissions
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins delete contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins delete contact submissions" ON public.contact_submissions
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins read newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins read newsletter subscribers" ON public.newsletter_subscribers
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins delete newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins delete newsletter subscribers" ON public.newsletter_subscribers
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
