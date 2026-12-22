import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import "../../assets/css/product.css";
import JsonLd from "../components/JsonLd";
import { fill, localizePath } from "../lib/i18n";
import { readReadyToShipProductBySlug } from "../lib/maris-database";
import {
  formatPublicProductCode,
  getProductHeading,
  getPublicProductSeoTitle,
  getPublicProductSlug,
  groupProductImagesByMetal,
  isRingProduct,
  localizeCatalogueValue
} from "../lib/product-display";
import {
  getReadyToShipCategoryPath,
  getReadyToShipProductCategory,
  getReadyToShipProductPath,
  READY_TO_SHIP_PATH
} from "../lib/ready-to-ship-catalogue";
import {
  canOrderReadyToShip,
  formatReadyToShipPrice,
  getReadyToShipCenterStoneNote,
  getReadyToShipPrice,
  getReadyToShipStartingPriceNote
} from "../lib/ready-to-ship-pricing";
import { BRAND_CONTACT, buildBreadcrumbJsonLd, buildPageMetadata } from "../lib/seo";
import { getSocialLink } from "../lib/social-links";
import { getReadyToShipSummary } from "../lib/ready-to-ship-specs";
import { uiText } from "../lib/ui-text";
import ProductHeading from "../components/ProductHeading";
import ProductSpecGroups from "../components/ProductSpecGroups";
import ReadyToShipActions from "./ReadyToShipActions";
import ProductGallery from "../product/[slug]/ProductGallery";
import ReadyToShipViewTracker from "./ReadyToShipViewTracker";
import styles from "./ready-product-specs.module.css";

const getProduct = cache((slug) => readReadyToShipProductBySlug(slug));
const chatLinks = [
  { label: "WhatsApp", href: "https://wa.me/" + BRAND_CONTACT.phone.replace(/\D/g, "") },
  getSocialLink("line")
];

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
  const heading = getProductHeading(product, locale, copy.bag.kinds, copy.catalogue.values);
  const name = heading.name;
  const price = getReadyToShipPrice(product, locale);
  const priceLabel = formatReadyToShipPrice(price, locale);
  const centerShape = localizeCatalogueValue(product.specs.stoneShape, "shape", copy.catalogue.values);
  const selectRingSize = isRingProduct(product);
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
  const canOrder = canOrderReadyToShip(product, locale);
  const actionPath = canOrder ? `${path}/order` : `/contact-order/${encodeURIComponent(product.sku)}?source=ready-to-ship`;
  const actionLabel = canOrder ? (locale === "th" ? "สั่งซื้อสินค้า" : "Place an order") : copy.readyToShip.requestQuote;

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
            <ProductHeading {...heading} />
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
                <ProductSpecGroups groups={specGroups} />
                {product.readyToShipDescription && <p className="product-description">{product.readyToShipDescription}</p>}
              </section>
            )}
            <ReadyToShipActions
              product={product}
              collectionLabel={uiText.en.readyToShip.title}
              actionPath={localizePath(actionPath, locale)}
              selectRingSize={selectRingSize}
              sizeLabel={copy.readyToShip.selectRingSize}
              actionLabel={actionLabel}
            />
            <div className={styles.chatActions} role="group" aria-label={copy.product.chatWithMaris}>
              {chatLinks.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
            </div>
            <p className="product-note">{copy.readyToShip.note}</p>
          </div>
        </div>
      </main>
    </>
  );
}
