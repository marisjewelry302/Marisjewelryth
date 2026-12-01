-- Clears the Supabase Security and Performance Advisor warnings.
--
-- The site reads and writes through the server with the service role, which
-- bypasses RLS, and product media is served from Cloudflare R2. None of the
-- policies dropped here are used by the app.

-- Security: pin the trigger function's search_path so a role that can create
-- objects cannot shadow now() for it.
alter function public.set_maris_updated_at() set search_path = '';

-- Security: these storage policies were made from the dashboard. The INSERT
-- one let anyone holding the public anon key upload into product-images, and
-- the SELECT one let them list every file. Public URLs of a public bucket are
-- served without any policy, so old links keep working.
drop policy if exists "Admin upload product images" on storage.objects;
drop policy if exists "Public read product images" on storage.objects;

-- Performance: the service role bypasses RLS, so this policy never granted
-- anything; it only made Postgres evaluate auth.role() for every row next to
-- the public read policy.
drop policy if exists "Service role full access on products" on public.products;

-- Performance: the dashboard-made customer tables already had these indexes
-- under other names, so the ones from the 20260626 migrations duplicated them.
-- Drop each copy only where its original exists, so a fresh database keeps one.
do $$
declare
  pair text[];
begin
  foreach pair slice 1 in array array[
    ['customer_bags_customer_id_item_key_key', 'idx_customer_bags_customer_item'],
    ['customer_bags_customer_id_idx', 'idx_customer_bags_customer_id'],
    ['customer_wishlists_customer_id_item_key_key', 'idx_customer_wishlists_customer_item'],
    ['customer_wishlists_customer_id_idx', 'idx_customer_wishlists_customer_id'],
    ['customer_email_subscribers_customer_id_idx', 'idx_customer_email_subscribers_customer_id']
  ] loop
    if exists (select 1 from pg_indexes where schemaname = 'public' and indexname = pair[1]) then
      execute format('drop index if exists public.%I', pair[2]);
    end if;
  end loop;
end;
$$;
