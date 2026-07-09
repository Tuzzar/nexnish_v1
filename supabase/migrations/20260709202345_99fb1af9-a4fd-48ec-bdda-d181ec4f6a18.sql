
-- Admins query reviews through their own session; they need column access.
GRANT SELECT (email) ON public.reviews TO authenticated;
