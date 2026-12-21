import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ADMIN_PERMISSIONS, requireAdminPermission } from "../../../lib/admin-api-auth";
import {
  createAdminProduct,
  deleteAdminProduct,
  readAdminCatalogueProduct,
  readAdminCatalogueProducts,
  updateAdminProduct
} from "../../../lib/maris-database";
import { localizePath } from "../../../lib/i18n";
import {
  getReadyToShipCategoryPath,
  getReadyToShipProductCategory,
  getReadyToShipProductPath,
  READY_TO_SHIP_PATH
} from "../../../lib/ready-to-ship-catalogue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(payload, status = 200) {
  return NextResponse.json(payload, {
    status,
    headers: {
      "Cache-Control": "private, no-store"
    }
  });
}

export async function GET(request) {
  const authorization = await requireAdminPermission(request);
  if (!authorization.ok) return authorization.response;

  // ?id= returns just that product, so the page can refresh one row.
  const productId = request.nextUrl.searchParams.get("id");

  if (productId) {
    try {
      const product = await readAdminCatalogueProduct(productId);
      return product ? json({ product }) : json({ error: "Product not found." }, 404);
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "Product could not be loaded." }, 500);
    }
  }

  try {
    const catalogue = await readAdminCatalogueProducts();
    return json(catalogue, catalogue.isConfigured ? 200 : 503);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Products could not be loaded." }, 500);
  }
}

export async function POST(request) {
  const authorization = await requireAdminPermission(request, ADMIN_PERMISSIONS.CATALOGUE_WRITE);
  if (!authorization.ok) return authorization.response;

  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON payload." }, 400);
  }

  try {
    const product = await createAdminProduct(body);
    return json({ product }, 201);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Product could not be created." }, error?.status || 500);
  }
}

export async function PATCH(request) {
  const authorization = await requireAdminPermission(request, ADMIN_PERMISSIONS.CATALOGUE_WRITE);
  if (!authorization.ok) return authorization.response;

  const productId = request.nextUrl.searchParams.get("id");

  if (!productId) {
    return json({ error: "Product id is required." }, 400);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON payload." }, 400);
  }

  try {
    const product = await updateAdminProduct(productId, body);
    if (body.specs?.stoneShape !== undefined || Object.keys(body).some((key) => key.startsWith("readyToShip"))) {
      const paths = new Set([
        READY_TO_SHIP_PATH,
        getReadyToShipCategoryPath(getReadyToShipProductCategory(product)),
        getReadyToShipProductPath(product)
      ]);
      for (const path of paths) {
        revalidatePath(path);
        revalidatePath(localizePath(path, "th"));
      }
    }
    return json({ product }, 200);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Product could not be updated." }, error?.status || 500);
  }
}

export async function DELETE(request) {
  const authorization = await requireAdminPermission(request, ADMIN_PERMISSIONS.CATALOGUE_DELETE);
  if (!authorization.ok) return authorization.response;

  const productId = request.nextUrl.searchParams.get("id");

  if (!productId) {
    return json({ error: "Product id is required." }, 400);
  }

  try {
    const result = await deleteAdminProduct(productId);
    return json(result, 200);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Product could not be deleted." }, 500);
  }
}
