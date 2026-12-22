import { NextResponse } from "next/server";
import { consumeAuthAttempt } from "../../../lib/auth-rate-limit";
import { createReadyToShipOrder, readPublicProductBySlug } from "../../../lib/maris-database";
import { isRingProduct } from "../../../lib/product-display";
import { isSameOriginRequest } from "../../../lib/request-security";
import { isValidUsSize } from "../../../lib/ring-size";

const FIELD_LIMITS = {
  name: 120, email: 254, phone: 40, address: 500, city: 100, region: 100, postalCode: 24, country: 100
};
const REQUIRED_FIELDS = ["name", "email", "phone", "address", "city", "country"];
const SUBMISSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(body, status) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) return json({ error: "forbidden" }, 403);

  const body = await request.json().catch(() => null);
  const { slug, currency, price, submissionId, ringSize } = body || {};
  if (typeof slug !== "string" || !slug.trim() || slug.length > 120
      || !["THB", "USD"].includes(currency) || !Number.isFinite(price) || price <= 0
      || typeof submissionId !== "string" || !SUBMISSION_ID.test(submissionId)) {
    return json({ error: "invalid" }, 400);
  }

  const shipping = Object.fromEntries(Object.keys(FIELD_LIMITS).map((key) => [
    key, typeof body.shipping?.[key] === "string" ? body.shipping[key].trim() : ""
  ]));
  if (REQUIRED_FIELDS.some((key) => !shipping[key])
      || Object.keys(FIELD_LIMITS).some((key) => shipping[key].length > FIELD_LIMITS[key])
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email)
      || shipping.phone.replace(/\D/g, "").length < 7) {
    return json({ error: "invalid" }, 400);
  }

  try {
    const limit = await consumeAuthAttempt({ request, action: "ready-to-ship-order", maxAttempts: 8 });
    if (limit.status === "not_configured") return json({ error: "unavailable" }, 503);
    if (!limit.allowed) return json({ error: "rate_limited" }, 429);

    // Use the public catalogue here so a retry can still resolve a product
    // whose last unit was reserved by the original submission.
    const { product } = await readPublicProductBySlug(slug);
    if (!product) return json({ error: "sold_out" }, 409);
    const needsSize = isRingProduct(product);
    if (needsSize && (typeof ringSize !== "string" || !isValidUsSize(ringSize))) {
      return json({ error: "invalid" }, 400);
    }

    const { data: orderNumber, error } = await createReadyToShipOrder({
      submissionId, productId: product.id, currency, price, shipping,
      ringSize: needsSize ? Number(ringSize) : null
    });
    if (error?.code === "P0002") return json({ error: "sold_out" }, 409);
    if (error?.code === "22023") return json({ error: "price_changed" }, 409);
    if (error || !orderNumber) return json({ error: "unavailable" }, 503);

    return json({ orderNumber }, 200);
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}
