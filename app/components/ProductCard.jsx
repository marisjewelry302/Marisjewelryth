"use client";

import Image from "next/image";
import { useShopLocale } from "../hooks/useShopLocale";
import { shopEn } from "../lib/ui-text-shop";
import { formatProductPrice } from "../lib/collections";
import { isOptimizableImageSrc } from "../lib/image-source";
import {
  getProductHeading,
  getPublicProductAltText,
  getPublicProductDisplayName,
  getPublicProductPath
} from "../lib/product-display";
import { getProductCarat, getProductFacetTokens, getProductMetalValues } from "../lib/product-facets";
import WishlistButton from "./WishlistButton";

// Catalogue photography is square; the card frame fixes both axes in CSS, so
// these values only reserve the right aspect ratio before the file arrives.
// The grid opens on a full row of cards, so the ones that land in the first
// viewport are the LCP candidates and must not wait for the lazy observer.
const CARD_IMAGE_SIZE = 1024;
const CARD_IMAGE_SIZES = "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw";

const FALLBACK_IMAGE = "/assets/images/logo.png";

// The card shows the product's cover and, on hover, its hover image - both set
// in admin and independent of the product page gallery. A piece without a
// hover image simply does not swap. `image` / `hover` are the static
// catalogue's names for the same two pictures.
function getCardImages(product) {
  const primaryImage = String(product.primaryImageUrl || product.coverImageUrl || product.image || "").trim() || FALLBACK_IMAGE;
  const hoverImage = String(product.hoverImageUrl || product.hover || "").trim();

  return { primaryImage, hoverImage: hoverImage !== primaryImage ? hoverImage : "" };
}

export default function ProductCard({ product, collectionLabel, collectionSlug = "", isAboveFold = false }) {
  const { locale, t, href: localHref } = useShopLocale();
  const productPath = getPublicProductPath(product);
  const href = localHref(productPath);
  const { code: headingCode, name: displayName, language } = getProductHeading(product, locale, t.bag.kinds, t.catalogue.values);
  // The wishlist keeps the English name so a saved piece reads the same in either language.
  const storedDisplayName = getPublicProductDisplayName(product);
  const productCode = product.sku || displayName;
  const { primaryImage, hoverImage } = getCardImages(product);
  const hasHoverImage = Boolean(hoverImage);
  const carat = getProductCarat(product);
  // Saved items keep the English title so the same piece reads the same from either language.
  const storedCollection = shopEn.collections[collectionSlug]?.title || collectionLabel;
  const wishlistItem = {
    id: `${product.collection || storedCollection}:${productCode}`,
    title: productCode,
    details: [storedDisplayName],
    image: primaryImage,
    href: productPath,
    collection: storedCollection,
    priceLabel: formatProductPrice(product.basePrice)
  };

  return (
    <article
      className="product-card is-clickable"
      data-code={productCode}
      data-carat={carat || ""}
      data-metal={getProductMetalValues(product).join(" ")}
      data-filters={getProductFacetTokens(product).join(" ")}
    >
      <a className={`product-card-link${hasHoverImage ? " has-hover-image" : ""}`} href={href} aria-label={`${t.catalogue.view} ${productCode} ${displayName}`}>
        <span className="product-card-image-frame">
          <Image
            className="product-card-image product-card-image-primary"
            src={primaryImage}
            alt={getPublicProductAltText(product, t.bag.kinds)}
            width={CARD_IMAGE_SIZE}
            height={CARD_IMAGE_SIZE}
            sizes={CARD_IMAGE_SIZES}
            loading={isAboveFold ? "eager" : "lazy"}
            fetchPriority={isAboveFold ? "high" : "auto"}
            unoptimized={!isOptimizableImageSrc(primaryImage)}
          />
          {hasHoverImage ? (
            <Image
              className="product-card-image product-card-image-hover"
              src={hoverImage}
              alt=""
              aria-hidden={true}
              loading="lazy"
              width={CARD_IMAGE_SIZE}
              height={CARD_IMAGE_SIZE}
              sizes={CARD_IMAGE_SIZES}
              unoptimized={!isOptimizableImageSrc(hoverImage)}
            />
          ) : null}
        </span>
      </a>
      <WishlistButton item={wishlistItem} />
      <div className="product-info">
        <h3>{headingCode}</h3>
        <p lang={language}>{displayName}</p>
        <p>{formatProductPrice(product.basePrice, locale)}</p>
      </div>
    </article>
  );
}
