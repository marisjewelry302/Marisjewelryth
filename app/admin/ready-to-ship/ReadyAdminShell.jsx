import Image from "next/image";
import AdminBodyClass from "../AdminBodyClass";
import AdminI18nScript from "../AdminI18nScript";
import AdminLangSwitch, { AdminLangToggleScript } from "../AdminLangSwitch";
import { readyAdminPath } from "./ready-admin";
import "../admin.css";
import styles from "./ready-admin.module.css";

export default function ReadyAdminShell({ lang, t, title, sku, actions, showListLink, productLink, children }) {
  return (
    <>
      <AdminBodyClass />
      <AdminI18nScript lang={lang} withMessages={false} />
      <div className="admin-page-shell" lang={lang} data-admin-lang={lang}>
        <header className="admin-topbar">
          <a className="admin-logo" href="/admin" aria-label={t("nav.dashboard")}>
            <Image src="/assets/images/logo.png" alt={t("page.logoAlt")} width={118} height={118} priority />
          </a>
          <h1>{t("page.title")}</h1>
          <div className="admin-actions">
            <AdminLangSwitch lang={lang} t={t} />
            <form method="post" action="/api/admin/logout">
              <button className="admin-logout" type="submit">{t("page.logout")}</button>
            </form>
          </div>
        </header>

        <main className={styles.shell} id="main-content">
          <nav className={styles.breadcrumbs} aria-label={t("page.navLabel")}>
            <a href="/admin">{t("nav.dashboard")}</a>
            <span aria-hidden="true">/</span>
            {showListLink ? <a href={readyAdminPath}>{t("nav.readyToShip")}</a> : <span>{t("nav.readyToShip")}</span>}
            {productLink ? (
              <>
                <span aria-hidden="true">/</span>
                <a href={productLink}>{t("readyAdmin.details")}</a>
              </>
            ) : null}
          </nav>
          <section className="admin-panel is-active" aria-labelledby="ready-admin-title">
            <div className={styles.heading}>
              <div>
                <h2 id="ready-admin-title">{title}</h2>
                {sku ? <p className={styles.sku}>{sku}</p> : null}
              </div>
              {actions ? <div className={styles.actions}>{actions}</div> : null}
            </div>
            {children}
          </section>
        </main>
      </div>
      <AdminLangToggleScript defer />
    </>
  );
}
