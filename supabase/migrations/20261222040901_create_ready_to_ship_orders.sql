create unique index if not exists idx_orders_ready_to_ship_submission
  on public.orders ((metadata->>'submissionId'))
  where channel = 'ready-to-ship';

create or replace function public.maris_create_ready_to_ship_order(
  p_submission_id uuid,
  p_product_id uuid,
  p_currency text,
  p_displayed_price numeric,
  p_shipping jsonb,
  p_ring_size numeric
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_product public.products%rowtype;
  v_order public.orders%rowtype;
  v_price numeric;
  v_result jsonb;
begin
  -- Serialize retries even when a request changes product after a network error.
  perform pg_advisory_xact_lock(hashtextextended(p_submission_id::text, 0));

  select * into v_order
    from public.orders
   where channel = 'ready-to-ship' and metadata->>'submissionId' = p_submission_id::text;

  if found then
    return v_order.order_number;
  end if;

  select * into v_product
    from public.products
   where id = p_product_id and status = 'active' and ready_to_ship
     and ready_to_ship_excludes_center_stone is not true
   for update;

  if not found or v_product.stock_quantity <= v_product.reserved_quantity then
    raise exception 'Product is unavailable for checkout.' using errcode = 'P0002';
  end if;

  v_price := case p_currency
    when 'THB' then coalesce(v_product.ready_to_ship_price_thb, v_product.base_price)
    when 'USD' then v_product.ready_to_ship_price_usd
  end;

  if v_price is null or v_price <= 0 or v_price is distinct from p_displayed_price then
    raise exception 'The checkout price has changed.' using errcode = '22023';
  end if;

  -- Keep guest contact information on the order. The admin order function
  -- updates matched customer profiles when given customer contact fields.
  v_result := public.maris_create_admin_order(
    p_product_id => p_product_id,
    p_quantity => 1,
    p_channel => 'ready-to-ship',
    p_unit_price_amount => v_price,
    p_currency => p_currency,
    p_placed_at => now(),
    p_metadata => jsonb_build_object('requestedRingSize', p_ring_size)
  );

  update public.orders
     set metadata = metadata || jsonb_build_object(
       'submissionId', p_submission_id,
       'shipping', p_shipping
     )
   where id = (v_result->>'orderId')::uuid;

  return v_result->>'orderNumber';
end;
$$;

revoke all on function public.maris_create_ready_to_ship_order(uuid, uuid, text, numeric, jsonb, numeric)
  from public, anon, authenticated;
grant execute on function public.maris_create_ready_to_ship_order(uuid, uuid, text, numeric, jsonb, numeric)
  to service_role;
