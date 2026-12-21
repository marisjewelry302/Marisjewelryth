"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCustomerSession } from "../hooks/useCustomerSession";
import { useShopLocale } from "../hooks/useShopLocale";
import { BAG_CHANGE_EVENT, createReadyToShipBagItem, getBagIdForProduct, readBag, updateBag } from "../lib/bag-store";
import { fill } from "../lib/i18n";
import { isOptimizableImageSrc } from "../lib/image-source";
import {
  formatReadyToShipPrice,
  getReadyToShipCenterStoneNote,
  getReadyToShipPrice
} from "../lib/ready-to-ship-pricing";
import {
  formatPublicProductCode,
  getPublicProductAltText,
  getProductHeading,
  isRingProduct,
  localizeCatalogueValue
} from "../lib/product-display";
import { getReadyToShipProductPath } from "../lib/ready-to-ship-catalogue";
import { getReadyToShipSummary } from "../lib/ready-to-ship-specs";
import { shopEn } from "../lib/ui-text-shop";
import { trackEvent } from "../lib/track";
import CatalogueEmptyLinks from "../components/CatalogueEmptyLinks";
import styles from "./ready-to-ship.module.css";

const FALLBACK_IMAGE = "/assets/images/logo.png";
// The first row is the only part that can sit in the opening viewport.
const ABOVE_FOLD_COUNT = 4;

function getDiscountPercent(price, compareAtPrice) {
  const now = Number(price);
  const was = Number(compareAtPrice);

  if (!Number.isFinite(now) || !Number.isFinite(was) || was <= now || now <= 0) {
    return 0;
  }

  return Math.round(((was - now) / was) * 100);
}

export default function ReadyToShipGrid({ products, loadFailed = false, categoryPage = false }) {
  const { locale, t, href: localHref } = useShopLocale();
  const copy = t.readyToShip;
  const { customer } = useCustomerSession();
  const [bagIds, setBagIds] = useState([]);

  // The bag lives in the browser, so it is read after mount and re-read when it changes elsewhere.
  useEffect(() => {
    const sync = () => setBagIds(readBag().map((item) => item.id));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(BAG_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(BAG_CHANGE_EVENT, sync);
    };
  }, []);

  async function toggleBag(product) {
    const id = getBagIdForProduct(product);

    const item = createReadyToShipBagItem(product, shopEn.readyToShip.title);

    const next = await updateBag((bag) => (
      bag.some((item) => item.id === id)
        ? bag.filter((item) => item.id !== id)
        : [item, ...bag]
    ), { customerId: customer?.id || "" });

    if (next.some((entry) => entry.id === id)) {
      trackEvent("add_to_cart", {
        item_id: formatPublicProductCode(product.sku),
        price: getReadyToShipPrice(product, locale)
      });
    }
  }

  if (!products.length) {
    return (
      <div className={styles.empty}>
        <p>{loadFailed ? copy.unavailable : categoryPage ? copy.categoryEmpty : copy.empty}</p>
        <CatalogueEmptyLinks
          links={[
            { href: "/collections", label: t.catalogue.emptyLinks.collections },
            { href: "/category/engagement-ring", label: t.catalogue.emptyLinks.engagementRings },
            { href: "/contact-us", label: t.catalogue.emptyLinks.contact }
          ]}
        />
      </div>
    );
  }

  return (
    <section className={styles.section} aria-label={copy.productsLabel}>
      <p className={styles.meta}>
        <span>{fill(copy.count, { count: products.length })}</span>
        <span>{copy.note}</span>
      </p>
      <ul className={styles.grid}>
        {products.map((product, index) => {
          const { code, name, language } = getProductHeading(product, locale, t.bag.kinds, t.catalogue.values);
          const image = String(product.primaryImageUrl || product.coverImageUrl || "").trim() || FALLBACK_IMAGE;
          const price = getReadyToShipPrice(product, locale);
          const compareAtPrice = locale === "th" && product.readyToShipPriceThb == null
            ? product.compareAtPrice
            : null;
          const percent = getDiscountPercent(price, compareAtPrice);
          const centerStoneNote = getReadyToShipCenterStoneNote(locale, {
            excludesCenterStone: product.readyToShipExcludesCenterStone,
            confirmCenterStone: product.readyToShipConfirmCenterStone
          });
          const priceLabel = formatReadyToShipPrice(price, locale);
          const showStartingPrice = price != null && product.readyToShipExcludesCenterStone;
          const centerShape = localizeCatalogueValue(product.specs?.stoneShape, "shape", t.catalogue.values);
          const selectRingSize = isRingProduct(product);
          const { setting, diamonds } = getReadyToShipSummary(product, copy.specLabels, locale, centerShape, {
            hideSize: selectRingSize
          });
          const specs = [...setting, ...diamonds];
          const inBag = bagIds.includes(getBagIdForProduct(product));

          return (
            <li key={product.id || product.sku} className={styles.card}>
              <Link
                className={styles.imageLink}
                href={localHref(getReadyToShipProductPath(product))}
                aria-label={fill(copy.view, { code: product.sku })}
              >
                <Image
                  className={styles.image}
                  src={image}
                  alt={getPublicProductAltText(product, t.bag.kinds)}
                  width={1024}
                  height={1024}
                  sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
                  loading={index < ABOVE_FOLD_COUNT ? "eager" : "lazy"}
                  unoptimized={!isOptimizableImageSrc(image)}
                />
                {percent ? <span className={styles.badge}>{fill(copy.off, { percent })}</span> : null}
              </Link>
              <div className={styles.info}>
                <h2 className={styles.code}>{code}</h2>
                <p className={styles.name} lang={language}>{name}</p>
                <p className={styles.price}>
                  {!showStartingPrice && <span className="sr-only">{copy.nowLabel}: </span>}
                  <strong className={styles.now}>
                    {showStartingPrice ? fill(copy.startingPriceWithoutCenterDiamond, { price: priceLabel }) : priceLabel}
                  </strong>
                  {percent ? (
                    <>
                      <span className="sr-only"> {copy.wasLabel}: </span>
                      <del className={styles.was}>{formatReadyToShipPrice(compareAtPrice, locale)}</del>
                    </>
                  ) : null}
                </p>
                {centerStoneNote && price != null && !showStartingPrice && (
                  <p className={styles.name}>{centerStoneNote}</p>
                )}
                {(product.readyToShipDescription || specs.length > 0) && (
                  <details className={styles.name}>
                    <summary>{copy.specifications}</summary>
                    {specs.length > 0 && (
                      <dl className={styles.specs}>
                        {specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                      </dl>
                    )}
                    {product.readyToShipDescription && <p>{product.readyToShipDescription}</p>}
                  </details>
                )}
              </div>
              {selectRingSize && !inBag ? (
                <Link className={styles.action} href={localHref(getReadyToShipProductPath(product))}>
                  {copy.selectRingSize}
                </Link>
              ) : (
              <button
                type="button"
                className={`${styles.action}${inBag ? ` ${styles.added}` : ""}`}
                aria-pressed={inBag}
                aria-label={fill(inBag ? t.product.removeLabel : t.product.addLabel, { code: product.sku })}
                onClick={() => toggleBag(product)}
              >
                {inBag ? t.product.addedToBag : t.product.addToBag}
              </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
