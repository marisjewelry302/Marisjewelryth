import Image from "next/image";
import { isOptimizableImageSrc } from "../../../lib/image-source";
import { formatReadyToShipPrice, getReadyToShipPrice, getReadyToShipStartingPriceNote } from "../../../lib/ready-to-ship-pricing";
import { localizeCatalogueValue } from "../../../lib/product-display";
import { getReadyToShipSummary } from "../../../lib/ready-to-ship-specs";
import { uiText } from "../../../lib/ui-text";
import ReadyAdminShell from "../ReadyAdminShell";
import {
  centerStoneLabels,
  getReadyAdminCenterStoneKey,
  getReadyAdminStock,
  getReadyAdminVisibility,
  readReadyAdmin,
  readReadyAdminProduct,
  readyAdminPath
} from "../ready-admin";
import styles from "../ready-admin.module.css";

export default async function ReadyAdminDetailsPage({ params, searchParams }) {
  const { id } = await params;
  const path = `${readyAdminPath}/${encodeURIComponent(id)}`;
  const { t, lang, canEdit } = await readReadyAdmin(path);
  const product = await readReadyAdminProduct(id);
  const { saved } = await searchParams;
  const name = product.name || product.sku;
  const visibility = getReadyAdminVisibility(product);
  const image = product.primaryImageUrl;
  const centerStoneNote = product.readyToShip && product.readyToShipExcludesCenterStone
    ? getReadyToShipStartingPriceNote(lang)
    : t(centerStoneLabels[getReadyAdminCenterStoneKey(product)]);
  const copy = uiText[lang];
  const centerShape = localizeCatalogueValue(product.specs.stoneShape, "shape", copy.catalogue.values);
  const { setting, diamonds } = getReadyToShipSummary(product, copy.readyToShip.specLabels, lang, centerShape);
  const details = [
    [t("readyAdmin.visibility"), <span className={styles.badge} data-visible={visibility === "visible"}>{t(`readyAdmin.${visibility}`)}</span>],
    [t("readyAdmin.stock"), product.stockQuantity],
    [t("readyAdmin.reserved"), product.reservedQuantity],
    [t("readyAdmin.available"), getReadyAdminStock(product)],
    [t("modal.readyToShipPriceUsd"), formatReadyToShipPrice(getReadyToShipPrice(product, "en"), "en")],
    [t("modal.readyToShipPriceThb"), formatReadyToShipPrice(getReadyToShipPrice(product, "th"), "th")],
    [t("modal.readyToShipCenterStoneNote"), centerStoneNote],
    ...setting,
    ...diamonds
  ];
  if (product.readyToShipDescription) details.push([t("modal.readyToShipDescription"), product.readyToShipDescription]);

  return (
    <ReadyAdminShell
      lang={lang}
      t={t}
      title={name}
      sku={product.name && product.sku}
      showListLink
      actions={
        <>
          <a className={`admin-secondary ${styles.button}`} href="/admin#inventory">{t("readyAdmin.manageStock")}</a>
          {canEdit ? <a className={`admin-primary ${styles.button}`} href={`${path}/edit`}>{t("readyAdmin.edit")}</a> : null}
        </>
      }
    >
      {saved === "1" ? <p className={styles.notice} role="status">{t("modal.saved")}</p> : null}
      <div className={styles.detail}>
        {image ? (
          <Image className={styles.image} src={image} alt={name} width={480} height={480} unoptimized={!isOptimizableImageSrc(image)} />
        ) : null}
        <dl className={styles.facts}>
          {details.map(([label, value], index) => (
            <div key={`${label}-${index}`}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </ReadyAdminShell>
  );
}
