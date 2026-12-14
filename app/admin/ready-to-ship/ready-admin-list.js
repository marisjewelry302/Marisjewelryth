import { notFound } from "next/navigation";
import { readAdminCatalogueProducts } from "../../lib/maris-database";
import {
  getReadyToShipCategory,
  getReadyToShipCategoryPath,
  getReadyToShipProductCategory
} from "../../lib/ready-to-ship-catalogue";
import { formatReadyToShipPrice, getReadyToShipPrice } from "../../lib/ready-to-ship-pricing";
import { localizePath } from "../../lib/i18n";
import { uiText } from "../../lib/ui-text";
import ReadyToShipNav from "../../ready-to-ship/ReadyToShipNav";
import ReadyAdminShell from "./ReadyAdminShell";
import { getReadyAdminStock, getReadyAdminVisibility, readReadyAdmin, readyAdminPath } from "./ready-admin";
import styles from "./ready-admin.module.css";

function matchesSearch(product, query) {
  const normalized = query.toLowerCase();
  const searchable = `${product.sku} ${product.name}`.normalize("NFKC").toLowerCase();
  if (normalized.split(/\s+/).every((word) => searchable.includes(word))) return true;

  const compactSku = (value) => value.toLowerCase().replace(/[\s_-]+/g, "");
  return /^[a-z\d][a-z\d\s_-]*$/i.test(normalized)
    && compactSku(product.sku).includes(compactSku(normalized));
}

export default async function ReadyAdminList({ searchParams, categoryKey }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.normalize("NFKC").trim().slice(0, 120) : "";
  const category = categoryKey ? getReadyToShipCategory(categoryKey) : null;
  const path = getReadyToShipCategoryPath(category, readyAdminPath);
  const { lang, t, canEdit } = await readReadyAdmin(path + (query ? `?${new URLSearchParams({ q: query })}` : ""));
  if (categoryKey && !category) notFound();

  const catalogue = await readAdminCatalogueProducts({ readyToShipOnly: true }).catch((error) => {
    console.error("[admin] Ready to Ship catalogue could not be loaded", error);
    return null;
  });
  const products = (catalogue?.products ?? []).filter((product) => (
    (!category || getReadyToShipProductCategory(product)?.key === category.key) && (!query || matchesSearch(product, query))
  ));
  const storefrontPath = localizePath(getReadyToShipCategoryPath(category), lang);

  return (
    <ReadyAdminShell
      lang={lang}
      t={t}
      title={category ? uiText[lang].collections[category.collection].title : t("nav.readyToShip")}
      showListLink={Boolean(category)}
      actions={
        <>
          <a className={`admin-secondary ${styles.button}`} href="/admin#products">{t("readyAdmin.manageProducts")}</a>
          <a className={`admin-secondary ${styles.button}`} href={storefrontPath}>{t("readyAdmin.viewStorefront")}</a>
        </>
      }
    >
      <div className={styles.listControls}>
        <ReadyToShipNav locale={lang} category={category} basePath={readyAdminPath} query={query} />
        <form action={path} method="get" role="search" className={`admin-form ${styles.search}`}>
          <label>
            {t("readyAdmin.searchLabel")}
            <input type="search" name="q" defaultValue={query} maxLength={120} />
          </label>
          <button className={`admin-primary ${styles.button}`} type="submit">{t("readyAdmin.search")}</button>
          {query && <a className={`admin-secondary ${styles.button}`} href={path}>{t("readyAdmin.clearSearch")}</a>}
        </form>
      </div>
      {!catalogue?.isConfigured ? (
        <p role="alert">{t("error.couldNotLoad", { label: t("nav.readyToShip") })}</p>
      ) : !products.length ? (
        <p className="admin-note">{t(query ? "readyAdmin.noMatches" : category ? "readyAdmin.categoryEmpty" : "readyAdmin.empty")}</p>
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
