import { redirect } from "next/navigation";
import ReadyAdminShell from "../../ReadyAdminShell";
import ReadyAdminForm from "../../ReadyAdminForm";
import {
  centerStoneLabels,
  getReadyAdminCenterStoneKey,
  readReadyAdmin,
  readReadyAdminProduct,
  readyAdminPath
} from "../../ready-admin";

export default async function ReadyAdminEditPage({ params }) {
  const { id } = await params;
  const path = `${readyAdminPath}/${encodeURIComponent(id)}`;
  const { lang, t, canEdit } = await readReadyAdmin(`${path}/edit`);
  if (!canEdit) redirect(path);

  const product = await readReadyAdminProduct(id);
  const initial = {
    readyToShip: String(product.readyToShip),
    readyToShipPriceUsd: String(product.readyToShipPriceUsd ?? ""),
    readyToShipPriceThb: String(product.readyToShipPriceThb ?? ""),
    readyToShipDescription: product.readyToShipDescription,
    readyToShipExcludesCenterStone: getReadyAdminCenterStoneKey(product)
  };
  const centerStoneOptions = Object.entries(centerStoneLabels).map(([value, key]) => [value, t(key)]);

  return (
    <ReadyAdminShell lang={lang} t={t} title={t("readyAdmin.edit")} sku={product.sku} showListLink productLink={path}>
      <ReadyAdminForm
        productId={product.id}
        productName={product.name || product.sku}
        detailsPath={path}
        initial={initial}
        centerStoneOptions={centerStoneOptions}
        labels={{
          visibility: t("readyAdmin.allowListing"),
          visibilityHint: t("modal.readyToShipHint"),
          yes: t("common.yes"),
          no: t("common.no"),
          priceUsd: t("modal.readyToShipPriceUsd"),
          priceThb: t("modal.readyToShipPriceThb"),
          priceHint: t("readyAdmin.priceHint"),
          centerStone: t("modal.readyToShipCenterStoneNote"),
          description: t("modal.readyToShipDescription"),
          save: t("modal.saveText"),
          saving: t("common.saving"),
          cancel: t("common.cancel"),
          saveFailed: t("modal.saveFailed"),
          forbidden: t("error.forbidden"),
          sessionEnded: t("error.sessionEnded"),
          signIn: t("page.signInAgain")
        }}
      />
    </ReadyAdminShell>
  );
}
