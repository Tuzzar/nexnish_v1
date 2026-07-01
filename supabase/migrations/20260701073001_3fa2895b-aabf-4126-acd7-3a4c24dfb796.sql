-- Ensure emails are unique (case-insensitive) and add a confirmation timestamp for future double opt-in
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_unique
  ON public.newsletter_subscribers ((lower(email)));

ALTER TABLE public.newsletter_subscribers
  ADD COLUMN IF NOT EXISTS confirmed_at timestamp with time zone;