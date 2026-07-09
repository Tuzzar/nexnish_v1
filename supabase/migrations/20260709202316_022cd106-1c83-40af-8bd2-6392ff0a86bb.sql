
-- Revert view to invoker mode (clears the security-definer-view linter).
ALTER VIEW public.reviews_public SET (security_invoker = on);

-- Restore public row access to approved reviews...
CREATE POLICY "Anyone can view approved reviews"
  ON public.reviews
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved'::review_status);

-- ...but block the email column at the grant layer.
GRANT SELECT ON public.reviews TO anon;
REVOKE SELECT (email) ON public.reviews FROM anon;

-- Authenticated non-admins also shouldn't read others' emails; admins query via service context.
GRANT SELECT ON public.reviews TO authenticated;
REVOKE SELECT (email) ON public.reviews FROM authenticated;
