-- Ready to Ship pricing and specifications are managed in Admin.
alter table public.products
  add column if not exists ready_to_ship_price_usd numeric(12, 0) check (ready_to_ship_price_usd > 0),
  add column if not exists ready_to_ship_price_thb numeric(12, 0) check (ready_to_ship_price_thb > 0),
  add column if not exists ready_to_ship_description text,
  add column if not exists ready_to_ship_excludes_center_stone boolean not null default false;
