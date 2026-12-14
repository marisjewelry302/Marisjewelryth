import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SESSION_COOKIE_NAME } from "../../lib/admin-auth";
import {
  ADMIN_PERMISSIONS,
  adminRoleHasPermission,
  authorizeAdminSessionValue
} from "../../lib/admin-authorization";
import { createAdminT } from "../../lib/admin-i18n";
import { readAdminLang } from "../../lib/admin-lang";
import { readAdminCatalogueProduct } from "../../lib/maris-database";

export const readyAdminPath = "/admin/ready-to-ship";

export async function readReadyAdmin(path) {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const authorization = await authorizeAdminSessionValue(session);
  if (!authorization.ok) {
    redirect(session ? "/admin/login" : `/admin/login?next=${encodeURIComponent(path)}`);
  }

  const lang = await readAdminLang();
  return {
    lang,
    t: createAdminT(lang).t,
    canEdit: adminRoleHasPermission(authorization.user.role, ADMIN_PERMISSIONS.CATALOGUE_WRITE)
  };
}

export async function readReadyAdminProduct(id) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) notFound();
  const product = await readAdminCatalogueProduct(id);
  if (!product) notFound();
  return product;
}

export function getReadyAdminStock(product) {
  return Math.max(0, product.stockQuantity - product.reservedQuantity);
}

export function getReadyAdminVisibility(product) {
  if (!product.readyToShip) return "disabled";
  if (product.status !== "active") return "inactive";
  return getReadyAdminStock(product) > 0 ? "visible" : "outOfStock";
}

export function getReadyAdminCenterStoneKey(product) {
  if (product.readyToShipConfirmCenterStone) return "confirm";
  return product.readyToShipExcludesCenterStone ? "excluded" : "none";
}

export const centerStoneLabels = {
  none: "modal.readyToShipNoCenterStoneNote",
  excluded: "modal.readyToShipExcludesCenterStone",
  confirm: "modal.readyToShipConfirmCenterStone"
};
