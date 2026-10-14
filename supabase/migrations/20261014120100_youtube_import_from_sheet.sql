-- One-time import of existing YouTube Premium customers from the Google Sheet (2026-10-14).
-- Runs only when the tracker is still empty, so it never duplicates data.
-- Monthly price is now ৳150 for everyone (was ৳130). Where the sheet had no amount,
-- the payment amount is estimated at ৳130/month and marked "Estimated" in notes.

DO $$
DECLARE
  lalon uuid;
  hasan uuid;
  c uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM public.yt_customers) THEN
    RAISE NOTICE 'yt_customers already has data — skipping sheet import';
    RETURN;
  END IF;

  INSERT INTO public.yt_accounts (label, notes)
    VALUES ('Lalon (lfokir2025)', 'Imported from Google Sheet') RETURNING id INTO lalon;
  INSERT INTO public.yt_accounts (label, notes)
    VALUES ('Hasan (sa001nvi)', 'Imported from Google Sheet') RETURNING id INTO hasan;

  -- ── Group: Lalon ──────────────────────────────────────────────
  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Raihan bhai', lalon, 150, '2025-05-01') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 1560, 12, '2025-05-01', '2026-05-01', '2025-05-01', 'Other',
            'Estimated amount (130/mo). Sheet: 2025 May – 2026 April clear');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Mahadi', lalon, 150, '2025-05-01') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES
      (c, 1560, 12, '2025-05-01', '2026-05-01', '2025-05-01', 'Other',
       'Estimated amount (130/mo). Sheet: 2025 May – 2026 April clear'),
      (c, 650, 5, '2026-05-01', '2026-10-01', '2026-05-01', 'Other',
       'Estimated amount (130/mo). Sheet: Sep 2026 clear');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Masum', lalon, 150, '2025-05-01') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES
      (c, 780, 6, '2025-05-01', '2025-11-01', '2025-05-01', 'Other',
       'Estimated amount (130/mo). Sheet: 6 month clear'),
      (c, 0, 10, '2025-11-01', '2026-09-01', '2025-11-01', 'Other',
       'Paid $7.33 (USD) — clear to August 2026. Update amount in BDT if needed');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Al amin', lalon, 150, '2026-01-01') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 780, 6, '2026-01-01', '2026-07-01', '2026-01-01', 'Other',
            'Estimated amount (130/mo). Sheet: 6 month paid');

  -- ── Group: Hasan ──────────────────────────────────────────────
  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Tafsir', hasan, 150, '2026-05-18') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 100, 1, '2026-05-18', '2026-06-18', '2026-05-18', 'Other',
            'Sheet: 100 tk paid, Jun 26');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date, notes)
    VALUES ('Ratul', hasan, 150, '2026-01-01', 'Sheet: January 2026 clear (start date not recorded)')
    RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 600, 6, '2026-02-01', '2026-08-01', '2026-02-01', 'Other',
            'Sheet: 600 tk paid, July 2026 clear');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Sifat vai', hasan, 150, '2026-05-18') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 390, 3, '2026-05-18', '2026-08-18', '2026-05-18', 'Other',
            'Sheet: 390 tk to Aug');

  INSERT INTO public.yt_customers (name, account_id, monthly_price, start_date)
    VALUES ('Mahmud vai', hasan, 150, '2026-10-14') RETURNING id INTO c;
  INSERT INTO public.yt_payments (customer_id, amount, months, period_start, period_end, paid_at, method, notes)
    VALUES (c, 300, 2, '2026-10-14', '2026-12-14', '2026-10-14', 'Other',
            'Sheet: 300 tk paid (2 months at 150)');
END $$;
