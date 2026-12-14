import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import "../../assets/css/product.css";
import JsonLd from "../components/JsonLd";
import { localizePath } from "../lib/i18n";
import { readReadyToShipProductBySlug } from "../lib/maris-database";
import {
  formatPublicProductCode,
  getPublicProductDisplayName,
  getPublicProductSeoTitle,
  getPublicProductSlug,
  groupProductImagesByMetal
} from "../lib/product-display";
import {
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
import { getReadyToShipSpecRows } from "../lib/ready-to-ship-specs";
import { uiText } from "../lib/ui-text";
import AddToBagButton from "../product/[slug]/AddToBagButton";
import ProductGallery from "../product/[slug]/ProductGallery";
import { ProductContactLink, ProductMetalProvider, ProductMetalSelector } from "../product/[slug]/ProductMetalContext";

const getProduct = cache((slug) => readReadyToShipProductBySlug(slug));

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
  const name = getPublicProductDisplayName(product, copy.bag.kinds);
  const price = getReadyToShipPrice(product, locale);
  const specs = getReadyToShipSpecRows(product.readyToShipSpecs, copy.readyToShip.specLabels, locale);
  const compareAtPrice = locale === "th" && product.readyToShipPriceThb == null ? product.compareAtPrice : null;
  const centerStoneNote = product.readyToShipExcludesCenterStone
    ? getReadyToShipStartingPriceNote(locale)
    : getReadyToShipCenterStoneNote(locale, { confirmCenterStone: product.readyToShipConfirmCenterStone });
  const trail = [{ name: copy.readyToShip.title, path: READY_TO_SHIP_PATH }];
  if (category) {
    trail.push({ name: copy.collections[category.collection].title, path: getReadyToShipCategoryPath(category) });
  }
  const imageSets = groupProductImagesByMetal(product.images, product.coverImageUrl);
  const metals = imageSets.map(({ key, label }) => ({ key, label }));

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd([...trail, { name: code, path }], locale)} />
      <main id="main-content" className="product-page">
        <nav className="product-breadcrumb" aria-label={copy.product.breadcrumb}>
          <ol>
            {trail.map((item) => <li key={item.path}><a href={localizePath(item.path, locale)}>{item.name}</a></li>)}
            <li><span aria-current="page">{code}</span></li>
          </ol>
        </nav>
        <ProductMetalProvider initialKey={imageSets[0].key}>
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
              <h1 data-product-title>{code}</h1>
              <h2 data-product-name>{name}</h2>
              <ProductMetalSelector metals={metals} />
              <p className="product-price" data-product-price>{formatReadyToShipPrice(price, locale)}</p>
              {price != null && compareAtPrice > price && (
                <p className="product-note"><span className="sr-only">{copy.readyToShip.wasLabel} </span><del>{formatReadyToShipPrice(compareAtPrice, locale)}</del></p>
              )}
              {centerStoneNote && <p className="product-note">{centerStoneNote}</p>}
              <div className="product-actions">
                <ProductContactLink
                  className="product-action is-primary is-contact"
                  productCode={product.sku}
                  hasMetalChoice={metals.length > 1}
                  readyToShip
                >
                  {copy.readyToShip.requestQuote}
                </ProductContactLink>
                <AddToBagButton product={product} collectionLabel={uiText.en.readyToShip.title} readyToShip />
              </div>
              <p className="product-note">{copy.readyToShip.note}</p>
              {(product.readyToShipDescription || specs.length > 0) && (
                <section className="product-spec-block" aria-labelledby="ready-product-specs">
                  <h3 className="product-kicker" id="ready-product-specs">{copy.readyToShip.specifications}</h3>
                  {specs.length > 0 && (
                    <dl className="product-specs">
                      {specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                    </dl>
                  )}
                  {product.readyToShipDescription && <p className="product-note">{product.readyToShipDescription}</p>}
                </section>
              )}
            </div>
          </div>
        </ProductMetalProvider>
      </main>
    </>
  );
}
