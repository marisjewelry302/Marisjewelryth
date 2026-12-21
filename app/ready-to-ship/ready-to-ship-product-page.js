import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import "../../assets/css/product.css";
import JsonLd from "../components/JsonLd";
import { fill, localizePath } from "../lib/i18n";
import { readReadyToShipProductBySlug } from "../lib/maris-database";
import {
  formatPublicProductCode,
  getPublicProductDisplayName,
  getPublicProductSeoTitle,
  getPublicProductSlug,
  groupProductImagesByMetal,
  localizeCatalogueValue
} from "../lib/product-display";
import {
  canSelectReadyToShipRingSize,
  getReadyToShipCategoryPath,
  getReadyToShipProductCategory,
  getReadyToShipProductPath,
  READY_TO_SHIP_PATH
} from "../lib/ready-to-ship-catalogue";
import {
  formatReadyToShipPrice,
  getReadyToShipCenterStoneNote,
  getReadyToShipPrice,
  getReadyToShipStartingPriceNote
} from "../lib/ready-to-ship-pricing";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "../lib/seo";
import { getReadyToShipSummary } from "../lib/ready-to-ship-specs";
import { uiText } from "../lib/ui-text";
import ReadyToShipActions from "./ReadyToShipActions";
import ProductGallery from "../product/[slug]/ProductGallery";
import ReadyToShipViewTracker from "./ReadyToShipViewTracker";
import styles from "./ready-product-specs.module.css";

const getProduct = cache((slug) => readReadyToShipProductBySlug(slug));

const marquiseRingHeading = {
  sku: "SR 0098 ER",
  code: "SR 0098",
  name: "Marquise Hidden Halo Engagement Ring"
};

export async function buildReadyToShipProductMetadata(params, locale) {
  const copy = uiText[locale];
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const title = getPublicProductSeoTitle(product, copy.bag.kinds);

  return buildPageMetadata({
    title: `${title} · ${copy.readyToShip.title} | Maris Jewelry`,
    description: `${title}. ${copy.readyToShip.note}`,
    path: getReadyToShipProductPath(product),
    image: product.primaryImageUrl || undefined,
    locale
  });
}

export default async function ReadyToShipProductView({ params, locale }) {
  const copy = uiText[locale];
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const path = getReadyToShipProductPath(product);
  if (slug !== getPublicProductSlug(product)) permanentRedirect(localizePath(path, locale));

  const category = getReadyToShipProductCategory(product);
  const code = formatPublicProductCode(product.sku);
  const heading = code === marquiseRingHeading.sku ? marquiseRingHeading : null;
  const name = heading?.name ?? getPublicProductDisplayName(product, copy.bag.kinds);
  const price = getReadyToShipPrice(product, locale);
  const priceLabel = formatReadyToShipPrice(price, locale);
  const centerShape = localizeCatalogueValue(product.specs.stoneShape, "shape", copy.catalogue.values);
  const selectRingSize = canSelectReadyToShipRingSize(product);
  const { setting, diamonds } = getReadyToShipSummary(product, copy.readyToShip.specLabels, locale, centerShape, { hideSize: selectRingSize });
  const specGroups = [
    { title: copy.readyToShip.settingSpecs, rows: setting },
    { title: copy.readyToShip.diamondSpecs, rows: diamonds }
  ].filter(({ rows }) => rows.length > 0);
  const compareAtPrice = locale === "th" && product.readyToShipPriceThb == null ? product.compareAtPrice : null;
  const centerStoneNote = product.readyToShipExcludesCenterStone
    ? getReadyToShipStartingPriceNote(locale)
    : getReadyToShipCenterStoneNote(locale, { confirmCenterStone: product.readyToShipConfirmCenterStone });
  const trail = [{ name: copy.readyToShip.title, path: READY_TO_SHIP_PATH }];
  if (category) {
    trail.push({ name: copy.collections[category.collection].title, path: getReadyToShipCategoryPath(category) });
  }
  const images = product.images.length || !product.primaryImageUrl
    ? product.images
    : [{ imageUrl: product.primaryImageUrl, altText: "" }];
  const imageSets = groupProductImagesByMetal(images, product.coverImageUrl);
  const quotePath = `/contact-order/${encodeURIComponent(product.sku)}?source=ready-to-ship`;

  return (
    <>
      <ReadyToShipViewTracker key={code} itemId={code} price={price} />
      <JsonLd data={buildBreadcrumbJsonLd([...trail, { name: code, path }], locale)} />
      <main id="main-content" className="product-page">
        <nav className="product-breadcrumb" aria-label={copy.product.breadcrumb}>
          <ol>
            {trail.map((item) => <li key={item.path}><a href={localizePath(item.path, locale)}>{item.name}</a></li>)}
            <li><span aria-current="page">{code}</span></li>
          </ol>
        </nav>
        <div className="product-detail">
          <div className="product-gallery-column">
            <ProductGallery
              imageSets={imageSets}
              coverImageUrl={product.coverImageUrl}
              video={product.videoUrl ? { src: product.videoUrl, poster: product.videoPosterUrl, position: product.videoPosition } : null}
              productCode={product.sku}
              productName={name}
            />
          </div>
          <div className="product-summary">
            <p className="product-kicker">{copy.readyToShip.title}</p>
            {heading ? (
              <div className={styles.productHeading}>
                <h1 className={styles.productCode} data-product-title>{heading.code}</h1>
                <p className={styles.productName} data-product-name lang="en">{name}</p>
              </div>
            ) : (
              <>
                <h1 data-product-title>{code}</h1>
                <h2 data-product-name>{name}</h2>
              </>
            )}
            <p className="product-price" data-product-price>
              {price != null && product.readyToShipExcludesCenterStone
                ? fill(copy.readyToShip.startingPriceWithoutCenterDiamond, { price: priceLabel })
                : priceLabel}
            </p>
            {price != null && compareAtPrice > price && (
              <p className="product-note"><span className="sr-only">{copy.readyToShip.wasLabel} </span><del>{formatReadyToShipPrice(compareAtPrice, locale)}</del></p>
            )}
            {centerStoneNote && <p className="product-note">{centerStoneNote}</p>}
            {(product.readyToShipDescription || specGroups.length > 0) && (
              <section className={styles.specifications} aria-labelledby="ready-product-specs">
                <h3 className="product-kicker" id="ready-product-specs">{copy.readyToShip.specifications}</h3>
                {specGroups.length > 0 && (
                  <div className={styles.groups}>
                    {specGroups.map(({ title, rows }) => (
                      <div key={title} className={styles.group}>
                        <h4>{title}</h4>
                        <dl>
                          {rows.map(([label, value]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ))}
                  </div>
                )}
                {product.readyToShipDescription && <p className="product-description">{product.readyToShipDescription}</p>}
              </section>
            )}
            <ReadyToShipActions
              product={product}
              collectionLabel={uiText.en.readyToShip.title}
              quotePath={localizePath(quotePath, locale)}
              selectRingSize={selectRingSize}
              sizeLabel={copy.readyToShip.selectRingSize}
              quoteLabel={copy.readyToShip.requestQuote}
            />
            <p className="product-note">{copy.readyToShip.note}</p>
          </div>
        </div>
      </main>
    </>
  );
}
