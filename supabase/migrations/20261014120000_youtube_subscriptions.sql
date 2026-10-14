-- YouTube Premium subscription tracker (admin-only).
-- yt_accounts  = host / family-group accounts customers are added to
-- yt_customers = people who buy the subscription
-- yt_payments  = each payment, covering a number of months

CREATE TABLE public.yt_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  host_email text,
  max_slots integer NOT NULL DEFAULT 5 CHECK (max_slots BETWEEN 1 AND 50),
  renewal_day integer CHECK (renewal_day BETWEEN 1 AND 31),
  monthly_cost numeric(10, 2) NOT NULL DEFAULT 0 CHECK (monthly_cost >= 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.yt_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  phone text,
  email text,
  account_id uuid REFERENCES public.yt_accounts(id) ON DELETE SET NULL,
  monthly_price numeric(10, 2) NOT NULL DEFAULT 0 CHECK (monthly_price >= 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.yt_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.yt_customers(id) ON DELETE CASCADE,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  months integer NOT NULL DEFAULT 1 CHECK (months BETWEEN 1 AND 36),
  period_start date NOT NULL,
  period_end date NOT NULL,
  paid_at date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL DEFAULT 'bKash',
  reference text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (period_end > period_start)
);

CREATE INDEX yt_customers_account_idx ON public.yt_customers (account_id);
CREATE INDEX yt_payments_customer_idx ON public.yt_payments (customer_id, period_end DESC);
CREATE INDEX yt_payments_paid_at_idx ON public.yt_payments (paid_at DESC);

CREATE TRIGGER yt_accounts_set_updated_at
  BEFORE UPDATE ON public.yt_accounts
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER yt_customers_set_updated_at
  BEFORE UPDATE ON public.yt_customers
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Private business data: only admins can read or write. No anon access at all.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.yt_accounts, public.yt_customers, public.yt_payments TO authenticated;
GRANT ALL ON public.yt_accounts, public.yt_customers, public.yt_payments TO service_role;

ALTER TABLE public.yt_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yt_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yt_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage yt_accounts" ON public.yt_accounts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage yt_customers" ON public.yt_customers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage yt_payments" ON public.yt_payments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
