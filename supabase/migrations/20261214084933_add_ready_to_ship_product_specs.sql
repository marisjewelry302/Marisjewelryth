alter table public.products
  add column ready_to_ship_setting text check (char_length(ready_to_ship_setting) <= 140),
  add column ready_to_ship_ring_size text check (char_length(ready_to_ship_ring_size) <= 60),
  add column ready_to_ship_resizable boolean,
  add column ready_to_ship_diamond_count integer check (ready_to_ship_diamond_count between 0 and 9999),
  add column ready_to_ship_total_diamond_carat numeric(9, 4) check (ready_to_ship_total_diamond_carat > 0),
  add column ready_to_ship_center_diamond_carat numeric(9, 4) check (ready_to_ship_center_diamond_carat > 0);
