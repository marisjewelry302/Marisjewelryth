import { createSupabaseAdminClient } from "./connection.js";

export async function createReadyToShipOrder({ submissionId, productId, currency, price, shipping, ringSize }) {
  const supabase = createSupabaseAdminClient();
  return supabase.rpc("maris_create_ready_to_ship_order", {
    p_submission_id: submissionId,
    p_product_id: productId,
    p_currency: currency,
    p_displayed_price: price,
    p_shipping: shipping,
    p_ring_size: ringSize
  });
}
