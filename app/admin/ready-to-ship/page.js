import { readAdminCatalogueProducts } from "../../lib/maris-database";
import { formatReadyToShipPrice, getReadyToShipPrice } from "../../lib/ready-to-ship-pricing";
import ReadyAdminShell from "./ReadyAdminShell";
import { getReadyAdminStock, getReadyAdminVisibility, readReadyAdmin, readyAdminPath } from "./ready-admin";
import styles from "./ready-admin.module.css";

export default async function ReadyAdminPage() {
  const { lang, t, canEdit } = await readReadyAdmin(readyAdminPath);
  const catalogue = await readAdminCatalogueProducts({ readyToShipOnly: true }).catch((error) => {
    console.error("[admin] Ready to Ship catalogue could not be loaded", error);
    return null;
  });
  const products = catalogue?.products ?? [];
  const storefrontPath = lang === "th" ? "/th/ready-to-ship" : "/ready-to-ship";

  return (
    <ReadyAdminShell
      lang={lang}
      t={t}
      title={t("nav.readyToShip")}
      actions={
        <>
          <a className={`admin-secondary ${styles.button}`} href="/admin#products">{t("readyAdmin.manageProducts")}</a>
          <a className={`admin-secondary ${styles.button}`} href={storefrontPath}>{t("readyAdmin.viewStorefront")}</a>
        </>
      }
    >
      {!catalogue?.isConfigured ? (
        <p role="alert">{t("error.couldNotLoad", { label: t("nav.readyToShip") })}</p>
      ) : !products.length ? (
        <p className="admin-note">{t("readyAdmin.empty")}</p>
      ) : (
        <div className={`admin-table-wrap ${styles.table}`} tabIndex={0} role="region" aria-labelledby="ready-admin-title">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("readyAdmin.product")}</th>
                <th scope="col">{t("readyAdmin.available")}</th>
                <th scope="col">{t("readyAdmin.visibility")}</th>
                <th scope="col">USD</th>
                <th scope="col">THB</th>
                <th scope="col">{t("readyAdmin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const path = `${readyAdminPath}/${encodeURIComponent(product.id)}`;
                const visibility = getReadyAdminVisibility(product);
                return (
                  <tr key={product.id}>
                    <th scope="row">
                      <a href={path}>{product.name || product.sku}</a>
                      {product.name && product.sku ? <span className={styles.sku}>{product.sku}</span> : null}
                    </th>
                    <td>{getReadyAdminStock(product)}</td>
                    <td><span className={styles.badge} data-visible={visibility === "visible"}>{t(`readyAdmin.${visibility}`)}</span></td>
                    <td>{formatReadyToShipPrice(getReadyToShipPrice(product, "en"), "en")}</td>
                    <td>{formatReadyToShipPrice(getReadyToShipPrice(product, "th"), "th")}</td>
                    <td>
                      <div className={styles.actions}>
                        <a className={`admin-secondary ${styles.button}`} href={path}>{t("readyAdmin.details")}</a>
                        {canEdit ? <a className={`admin-secondary ${styles.button}`} href={`${path}/edit`}>{t("common.edit")}</a> : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ReadyAdminShell>
  );
}
