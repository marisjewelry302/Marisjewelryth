alter table public.products
  add column ready_to_ship_metal_color text
    check (ready_to_ship_metal_color in ('white-gold', 'yellow-gold', 'rose-gold', 'platinum', 'palladium', 'silver')),
  add column ready_to_ship_side_diamond_count integer
    check (ready_to_ship_side_diamond_count between 0 and 9999),
  add column ready_to_ship_side_diamond_details text
    check (char_length(ready_to_ship_side_diamond_details) <= 300),
  add column ready_to_ship_side_diamond_carat numeric(9, 4)
    check (ready_to_ship_side_diamond_carat > 0);
