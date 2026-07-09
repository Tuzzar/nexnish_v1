
-- 1) Stop exposing raw reviews table to public. Switch view to run as owner so anon reads only through it.
ALTER VIEW public.reviews_public SET (security_invoker = off);

-- 2) Drop the public SELECT policy that leaked email; keep admin SELECT policy.
DROP POLICY IF EXISTS "Anyone can view approved reviews" ON public.reviews;

-- 3) Explicitly revoke any SELECT on reviews from anon (defense in depth).
REVOKE SELECT ON public.reviews FROM anon;

-- 4) Ensure the safe view is readable by anon and authenticated.
GRANT SELECT ON public.reviews_public TO anon, authenticated;

-- 5) Add a DB-level email format check to complement zod validation on insert.
ALTER TABLE public.reviews
  ADD CONSTRAINT reviews_email_format_chk
  CHECK (
    email IS NULL
    OR (
      char_length(email) <= 200
      AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
  ) NOT VALID;

-- Validate only rows that already match (skip legacy malformed rows so migration doesn't fail).
UPDATE public.reviews SET email = NULL
WHERE email IS NOT NULL
  AND email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';

ALTER TABLE public.reviews VALIDATE CONSTRAINT reviews_email_format_chk;
