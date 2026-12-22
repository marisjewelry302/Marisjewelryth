-- Older deployments still require the original order item name and price fields.
-- PostgreSQL ignores keys for columns absent from a freshly migrated database.
create or replace function public.maris_fill_legacy_order_item_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item jsonb := to_jsonb(new);
begin
  return jsonb_populate_record(new, jsonb_build_object(
    'product_name', coalesce(v_item->>'product_name', new.item_name),
    'unit_price', coalesce(v_item->>'unit_price', new.unit_price_amount::text),
    'total_price', coalesce(v_item->>'total_price', new.total_amount::text)
  ));
end;
$$;

create or replace trigger fill_legacy_order_item_fields
before insert on public.order_items
for each row
when (new.item_name is not null)
execute function public.maris_fill_legacy_order_item_fields();

revoke all on function public.maris_fill_legacy_order_item_fields() from public, anon, authenticated;
