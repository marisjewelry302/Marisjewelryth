-- NULL asks the customer to confirm whether the sheet price includes the center stone.
alter table public.products alter column ready_to_ship_excludes_center_stone drop not null;
