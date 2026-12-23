import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { readPublicProductBySlug, readRelatedPublicProducts } from "../../lib/maris-database.js";
import {
  getMeaningfulText,
  getPublicProductAltText,
  getPublicProductDisplayName,
  getProductHeading,
  isRingProduct,
  getPublicProductPath,
  getPublicProductSeoTitle,
  getPublicProductSlug,
  getPublicVariantDisplayName,
  groupProductImagesByMetal,
  formatPublicProductCode,
  localizeCatalogueValue
} from "../../lib/product-display.js";
import JsonLd from "../../components/JsonLd";
import WishlistButton from "../../components/WishlistButton";
import ProductGallery from "./ProductGallery";
import { ProductBagAction, ProductContactLink, ProductMetalProvider, ProductMetalSelector, ProductRingSizeSelector } from "./ProductMetalContext";
import ProductHeading from "../../components/ProductHeading";
import ProductSpecGroups from "../../components/ProductSpecGroups";
import { getReadyToShipSummary } from "../../lib/ready-to-ship-specs";
import SocialIcon from "../../components/SocialIcon";
import { getSocialLink } from "../../lib/social-links";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProductJsonLd
} from "../../lib/seo";
import { THAI_LOCALE, fill, localizePath } from "../../lib/i18n";
import { uiText } from "../../lib/ui-text";

import Image from "next/image";
import { isOptimizableImageSrc } from "../../lib/image-source";
import { formatGemCarat } from "../../lib/gem-report";

// Chat shortcuts under "Contact Maris to Order", for customers who would
// rather message the shop than fill in the order form.
const PRODUCT_SOCIAL_LINKS = ["line", "facebook", "instagram"].map(getSocialLink).filter(Boolean);

// The packaging photo lives with the product photos (product-images/site/) in R2,
// or in Supabase Storage before the move. The copy in assets/ is the fallback.
const MEDIA_BASE_URL = String(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").trim().replace(/\/+$/, "");
const PACKAGING_IMAGE_SRC = MEDIA_BASE_URL
  ? `${MEDIA_BASE_URL}/product-images/site/maris-packaging.webp`
  : process.env.SUPABASE_URL
    ? `${process.env.SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/product-images/site/maris-packaging.webp`
    : "/assets/images/service/maris-packaging.webp";

export const revalidate = 60;
const getProductBySlug = cache((slug) => readPublicProductBySlug(slug));

// Details of the piece as photographed. The metal is picked with the selector
// above, so it has no row; carat weight leads because buyers compare it first.
const PRODUCT_SPEC_KEYS = ["caratWeight", "stoneType", "stoneShape"];

// Every stone of the sample piece, from the gem report imported in the admin.
// A column only shows when some line fills it; the carat is the line's total,
// so the column adds up to the footer.
const GEM_REPORT_KEYS = ["stone", "shape", "size", "quantity", "caratTotal"];

function readGemReportCell(stone, key) {
  return key === "caratTotal" ? formatGemCarat(stone.caratTotal) : getMeaningfulText(stone[key]);
}

// A pasted product code reaches this route percent-encoded ("SR%200015%20ER"),
// and the segment arrives here as written, so it is decoded before it is looked
// up. A malformed escape is not worth throwing over - it simply will not match.
function readRequestedSlug(slug) {
  const value = String(slug || "");

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function formatPrice(basePrice, locale = "en") {
  const isThai = locale === THAI_LOCALE;

  if (basePrice === null || basePrice === undefined || Number(basePrice) === 0) {
    return isThai ? "สอบถามราคา" : "Price on request";
  }

  return `${Number(basePrice).toLocaleString()} ${isThai ? "บาท" : "THB"}`;
}

export async function buildProductMetadata({ params, locale = "en" }) {
  const copy = uiText[locale === THAI_LOCALE ? "th" : "en"];
  const { slug } = await params;
  const { product } = await getProductBySlug(readRequestedSlug(slug));

  if (!product) {
    return { title: "Maris Jewelry" };
  }

  const seoTitle = getPublicProductSeoTitle(product, copy.bag.kinds);
  const collectionLabel = copy.collections[product.collection]?.title || product.category || "Maris Jewelry";
  const productPath = getPublicProductPath(product);
  const metadata = buildPageMetadata({
    title: `${seoTitle} | Maris Jewelry`,
    description: fill(copy.product.metaDescription, { title: seoTitle, collection: collectionLabel }),
    path: productPath,
    image: product.primaryImageUrl || product.images?.[0]?.imageUrl,
    locale
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "website"
    }
  };
}

export async function generateMetadata({ params }) {
  return buildProductMetadata({ params });
}

export default async function ProductPage({ params }) {
  return ProductPageView({ params });
}

export async function ProductPageView({ params, locale = "en" }) {
  const copy = uiText[locale === THAI_LOCALE ? "th" : "en"];
  const t = copy.product;
  const quoteLabel = locale === THAI_LOCALE ? "ขอใบเสนอราคา" : "Request a Quote";
  const { slug } = await params;
  const requestedSlug = readRequestedSlug(slug);
  const { product } = await getProductBySlug(requestedSlug);

  if (!product) {
    notFound();
  }

  const canonicalSlug = getPublicProductSlug(product);

  // Legacy slugs and raw SKUs both resolve, so send them to the one canonical
  // path rather than serving the same piece under several URLs.
  if (canonicalSlug && requestedSlug !== canonicalSlug) {
    permanentRedirect(localizePath(`/product/${canonicalSlug}`, locale));
  }

  const { products: relatedProducts } = await readRelatedPublicProducts(product.collection, product.id, { sku: product.sku });
  const collectionLabel = copy.collections[product.collection]?.title || product.category || "Maris Jewelry";
  // What the bag and wishlist store: always the English title, so a saved piece reads the same in either language.
  const storedCollectionLabel = uiText.en.collections[product.collection]?.title || product.category || "Maris Jewelry";
  // What the bag and wishlist store stays English; what the page shows is in the page language.
  const storedDisplayName = getPublicProductDisplayName(product);
  const heading = getProductHeading(product, locale, copy.bag.kinds, copy.catalogue.values);
  const displayName = heading.name;
  const selectRingSize = isRingProduct(product);
  const localizeValue = (group, value) => localizeCatalogueValue(value, group, copy.catalogue.values);
  const productCode = formatPublicProductCode(product.sku);
  const collectionLine = getMeaningfulText(product.collectionName);
  const productPath = getPublicProductPath(product);
  const productSpecs = PRODUCT_SPEC_KEYS
    .map((key) => ({
      key,
      label: t.specs[key],
      value: key === "stoneType"
        ? localizeValue("stone", getMeaningfulText(product.specs?.[key]))
        : key === "stoneShape"
          ? localizeValue("shape", getMeaningfulText(product.specs?.[key]))
          : getMeaningfulText(product.specs?.[key])
    }))
    .filter((spec) => spec.value);
  const centerShape = localizeValue("shape", getMeaningfulText(product.specs?.stoneShape));
  const { setting, diamonds } = getReadyToShipSummary(product, copy.readyToShip.specLabels, locale, centerShape, { hideSize: selectRingSize });
  const sampleRows = productSpecs.map(({ label, value }) => [label, value]);
  const specGroups = [
    { title: copy.readyToShip.settingSpecs, rows: setting },
    { title: diamonds.length ? copy.readyToShip.diamondSpecs : t.stoneDetails, rows: diamonds.length ? diamonds : sampleRows }
  ];
  const gemStones = product.readyToShip && diamonds.length ? [] : product.gemReport?.stones || [];
  const gemColumns = GEM_REPORT_KEYS
    .filter((key) => gemStones.some((stone) => readGemReportCell(stone, key)))
    .map((key) => [key, t.gemColumns[key]]);
  const productDescription = getMeaningfulText(product.readyToShipDescription || product.description);
  // Older catalogue entries record the sample alloy and diamond figures in the description.
  const sampleGold = productDescription.match(/(?:^|,\s*)(\d{1,2}K)(?=\s*(?:,|$))/i)?.[1];
  const legacyDiamonds = productDescription.match(/(?:^|,\s*)(\d+)\s+diamonds?\s*\/\s*(\d+(?:\.\d+)?)\s*ct\b/i);
  const reportCarat = gemStones.every((stone) => stone.caratTotal != null)
    ? formatGemCarat(product.gemReport?.totalCarat)
    : "";
  const caratWeight = productSpecs.find((spec) => spec.key === "caratWeight")?.value;
  const stoneSummary = reportCarat
    ? fill(t.summaryStones, { count: product.gemReport.totalQuantity, carat: reportCarat })
    : legacyDiamonds
      ? fill(t.summaryDiamonds, { count: legacyDiamonds[1], carat: legacyDiamonds[2] })
      : caratWeight;
  const shortSpecs = [sampleGold && fill(t.summaryGold, { purity: sampleGold.toUpperCase() }), stoneSummary]
    .filter(Boolean)
    .join(" · ");
  const imageSets = groupProductImagesByMetal(product.images, product.coverImageUrl);
  const metalOptions = imageSets.length > 1 ? imageSets.map(({ key, label }) => ({ key, label })) : [];
  const wishlistItem = {
    id: `${product.collection || storedCollectionLabel}:${product.sku}`,
    title: product.sku,
    details: [storedDisplayName],
    image: product.primaryImageUrl,
    href: productPath,
    collection: storedCollectionLabel,
    priceLabel: formatPrice(product.basePrice)
  };
  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbJsonLd([
        ...(product.collection ? [{ name: collectionLabel, path: `/category/${product.collection}` }] : []),
        { name: displayName, path: productPath }
      ], locale),
      buildProductJsonLd({ product, displayName, collectionLabel, locale })
    ].filter(Boolean)
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <main id="main-content" className="product-page">
        <nav className="product-breadcrumb" aria-label={t.breadcrumb}>
          <ol>
            <li><a href={localizePath("/", locale)}>{copy.common.home}</a></li>
            {product.collection && (
              <li><a href={localizePath(`/category/${product.collection}`, locale)}>{collectionLabel}</a></li>
            )}
            <li><span aria-current="page">{productCode}</span></li>
          </ol>
        </nav>
        <ProductMetalProvider initialKey={imageSets[0].key} product={product} selectRingSize={selectRingSize}>
          <div className="product-detail">
            <div className="product-gallery-column">
              <ProductGallery
                imageSets={imageSets}
                coverImageUrl={product.coverImageUrl}
                video={product.videoUrl ? { src: product.videoUrl, poster: product.videoPosterUrl, position: product.videoPosition } : null}
                productCode={product.sku}
                productName={displayName}
              />
            </div>

            <div className="product-summary">
              <p className="product-kicker" data-product-collection>{collectionLabel}</p>
              <div className="product-name-group">
                <ProductHeading {...heading} />
                {shortSpecs && <p className="product-short-specs">{shortSpecs}</p>}
              </div>
              {/* Rows left blank store "-", which is not copy worth printing. */}
              {collectionLine && (
                <p className="product-collection-line" data-product-collection-name>
                  {collectionLine}
                </p>
              )}

              <ProductMetalSelector metals={metalOptions} />

              {/* Price and the order buttons come straight after the metal choice so
                  they sit above the fold on desktop, however long the spec block is. */}
              {(product.basePrice === null || Number(product.basePrice) !== 0) && (
                <p className="product-price" data-product-price>{formatPrice(product.basePrice, locale)}</p>
              )}

              <ProductRingSizeSelector />
              <div className="product-actions">
                <ProductContactLink
                  className="product-action is-primary is-contact"
                  productCode={product.sku}
                  hasMetalChoice={metalOptions.length > 1}
                >
                  {quoteLabel}
                </ProductContactLink>
                <ProductBagAction product={product} collectionLabel={storedCollectionLabel} />
                <WishlistButton item={wishlistItem} variant="action" />
              </div>

              {/* Every piece is made to order, so the specs describe the sample
                  and say plainly that each one can be changed. */}
              {(specGroups.some(({ rows }) => rows.length > 0) || gemStones.length > 0 || productDescription || product.variants.length > 0) && (
                <section className="product-spec-block" aria-labelledby="product-specs-heading">
                  <h3 className="product-kicker" id="product-specs-heading">
                    {product.readyToShip ? copy.readyToShip.specifications : t.sampleDetails}
                  </h3>
                  <ProductSpecGroups groups={specGroups} />
                  {gemStones.length > 0 && (
                    <details className="product-gem-report" data-product-gem-report>
                      <summary>{t.stoneDetails}</summary>
                      <table className="product-gem-table">
                        <caption>{t.stoneDetails}</caption>
                        <thead>
                          <tr>
                            {gemColumns.map(([key, label]) => (
                              <th key={key} scope="col" className={`is-${key}`}>{label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {gemStones.map((stone, index) => (
                            <tr key={index}>
                              {gemColumns.map(([key]) => (
                                <td key={key} className={`is-${key}`}>
                                  {key === "stone"
                                    ? localizeValue("stone", readGemReportCell(stone, key))
                                    : key === "shape"
                                      ? localizeValue("shape", readGemReportCell(stone, key))
                                      : readGemReportCell(stone, key)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                        {gemStones.length > 1 && (
                          <tfoot>
                            <tr>
                              {gemColumns.map(([key], columnIndex) => (
                                <td key={key} className={`is-${key}`}>
                                  {columnIndex === 0
                                    ? t.total
                                    : key === "quantity"
                                      ? product.gemReport.totalQuantity
                                      : key === "caratTotal"
                                        ? formatGemCarat(product.gemReport.totalCarat)
                                        : ""}
                                </td>
                              ))}
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </details>
                  )}
                  {productDescription && (
                    <p className="product-description" data-product-description>
                      {productDescription}
                    </p>
                  )}

                  {product.variants.length > 0 && (
                    <ul className="product-details-list" data-product-details>
                      {product.variants.map((variant) => (
                        <li key={variant.id}>
                          {getPublicVariantDisplayName(variant)}
                        </li>
                      ))}
                    </ul>
                  )}
                  {!product.readyToShip && (
                    <p className="product-note product-spec-note" data-product-spec-note>{t.sampleNote}</p>
                  )}
                </section>
              )}

              <div className="product-social" role="group" aria-label={t.chatWithMaris}>
                <span className="product-social-label">{t.chatWithMaris}</span>
                <div className="product-social-links">
                  {PRODUCT_SOCIAL_LINKS.map((item) => (
                    <a
                      key={item.key}
                      className={`product-social-link is-${item.key}`}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                    >
                      <SocialIcon label={item.label} />
                    </a>
                  ))}
                </div>
              </div>
              <p className="product-note">{t.availabilityNote}</p>
            </div>
          </div>
          <div className="product-sticky-cta">
            <ProductContactLink
              className="product-action is-primary is-contact"
              productCode={product.sku}
              hasMetalChoice={metalOptions.length > 1}
            >
              {quoteLabel}
            </ProductContactLink>
          </div>
        </ProductMetalProvider>

        <section className="product-promises" aria-labelledby="product-promises-heading" data-product-promises>
          <p className="product-kicker" id="product-promises-heading">{t.promisesLabel}</p>
          <ul className="product-promise-list">
            {t.promises.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="product-extra" aria-label={t.infoLabel} data-product-extra>
          <div className="product-extra-media">
            <Image src={PACKAGING_IMAGE_SRC} alt={t.infoImageAlt} fill sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1368px) 47vw, 620px" unoptimized />
          </div>
          <div className="product-extra-list">
            {t.info.map((item) => (
              <details key={item.title} name="product-extra" open={item.open || undefined}>
                <summary>{item.title}</summary>
                <div className="product-extra-body">
                  <p>{item.text}</p>
                  {item.links && (
                    <p className="product-extra-links">
                      {item.links.map(([label, href]) => (
                        <a key={href} href={localizePath(href, locale)}>{label}</a>
                      ))}
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="also-like" data-also-like-section>
            <h2>{t.alsoLike}</h2>
            <div className="also-grid" data-also-like>
              {relatedProducts.map((item) => (
                <a key={item.id} className="also-card" href={localizePath(getPublicProductPath(item), locale)}>
                  {item.primaryImageUrl && (
                    <Image src={item.primaryImageUrl} alt={getPublicProductAltText(item, copy.bag.kinds)} width={1024} height={1024} sizes="(max-width: 900px) 50vw, 25vw" unoptimized={!isOptimizableImageSrc(item.primaryImageUrl)} />
                  )}
                  <span>{getProductHeading(item, locale, copy.bag.kinds, copy.catalogue.values).code}</span>
                  <small>{getProductHeading(item, locale, copy.bag.kinds, copy.catalogue.values).name}</small>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
