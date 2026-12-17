// Product feed for Meta Commerce Manager (Facebook / Instagram Shopping product
// tags). Each item links to the corresponding Ready to Ship product page.
//
// RSS 2.0 with the Google product namespace, which Meta reads as a data feed.
import { COLLECTIONS } from "./collections.js";
import { localizePath, THAI_LOCALE } from "./i18n.js";
import {
  formatPublicProductCode,
  getMeaningfulText,
  getPublicProductKind,
  getPublicProductSeoTitle
} from "./product-display.js";
import { getReadyToShipProductPath, READY_TO_SHIP_PATH } from "./ready-to-ship-catalogue.js";
import {
  getReadyToShipCenterStoneNote,
  getReadyToShipStartingPriceNote
} from "./ready-to-ship-pricing.js";
import { BRAND_NAME, SITE_URL, absoluteUrl } from "./seo.js";

const MAX_ADDITIONAL_IMAGES = 10;
const MAX_DESCRIPTION_LENGTH = 5000;

const GOOGLE_CATEGORY_BY_KIND = {
  ring: "Apparel & Accessories > Jewelry > Rings",
  "wedding-band": "Apparel & Accessories > Jewelry > Rings",
  earrings: "Apparel & Accessories > Jewelry > Earrings",
  pendant: "Apparel & Accessories > Jewelry > Necklaces",
  bracelet: "Apparel & Accessories > Jewelry > Bracelets",
  piece: "Apparel & Accessories > Jewelry"
};

function escapeXml(value) {
  return String(value ?? "")
    // Control characters other than tab and newlines are not allowed in XML 1.0.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// The feed sells the Thai Ready to Ship price only. The shared pricing helper falls
// back to the regular base price, which is not what the piece is sold for here, so
// the feed reads the column directly and drops pieces that have no Thai price.
function readPrice(product) {
  const price = Number(product.readyToShipPriceThb);
  return Number.isFinite(price) && price > 0 ? price : null;
}

// Meta fetches every image itself, so each one must be an absolute HTTPS URL.
// Returns "" for anything that cannot be turned into one.
function toHttpsImageUrl(url) {
  try {
    const parsed = new URL(absoluteUrl(url));
    return parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function collectImageUrls(product) {
  // The cover image leads. primaryImageUrl is the metal-filtered fallback chosen
  // by the database layer when the cover is not in the Ready to Ship metal set.
  const urls = [
    product.coverImageUrl,
    product.primaryImageUrl,
    ...(Array.isArray(product.images) ? product.images.map((image) => image.imageUrl) : [])
  ]
    .map((url) => String(url || "").trim())
    .filter(Boolean)
    .map(toHttpsImageUrl)
    .filter(Boolean);

  return [...new Set(urls)];
}

function buildDescription(product, title, collectionLabel) {
  // Only the Ready to Ship description describes this listing. The general product
  // description can cover other metals or stones, so it is never used here.
  const stored = getMeaningfulText(product.readyToShipDescription);
  const description = stored || `${title} from ${collectionLabel || BRAND_NAME}, available from Maris Jewelry in Bangkok.`;
  const priceNote = product.readyToShipExcludesCenterStone
    ? getReadyToShipStartingPriceNote("en")
    : getReadyToShipCenterStoneNote("en", { confirmCenterStone: product.readyToShipConfirmCenterStone });
  const descriptionLimit = MAX_DESCRIPTION_LENGTH - (priceNote ? priceNote.length + 1 : 0);
  const text = description.length > descriptionLimit
    ? description.slice(0, descriptionLimit - 1) + "…"
    : description;
  return priceNote ? `${text} ${priceNote}` : text;
}

// A piece needs a price, a photo and a product page to be listed. Price-less
// pieces stay off the feed rather than carrying an invented price (the same rule
// as the product structured data).
export function toMetaCatalogItem(product = {}) {
  const sku = String(product.sku || "").trim();
  const price = readPrice(product);
  const images = collectImageUrls(product);
  const path = getReadyToShipProductPath(product);

  if (!sku || !(product.availableQuantity > 0) || price === null || images.length === 0 || path === READY_TO_SHIP_PATH) {
    return null;
  }

  const title = getPublicProductSeoTitle(product);
  const collectionLabel = COLLECTIONS[product.collection]?.title || getMeaningfulText(product.category) || "";

  return {
    id: formatPublicProductCode(sku),
    title,
    description: buildDescription(product, title, collectionLabel),
    availability: "in stock",
    condition: "new",
    price: `${price.toFixed(2)} THB`,
    link: absoluteUrl(localizePath(path, THAI_LOCALE)),
    imageLink: images[0],
    additionalImageLinks: images.slice(1, 1 + MAX_ADDITIONAL_IMAGES),
    brand: BRAND_NAME,
    googleProductCategory: GOOGLE_CATEGORY_BY_KIND[getPublicProductKind(product)] || GOOGLE_CATEGORY_BY_KIND.piece,
    productType: collectionLabel
  };
}

export function buildMetaCatalogItems(products = []) {
  const seen = new Set();

  return products
    .map(toMetaCatalogItem)
    .filter((item) => {
      // Meta rejects a feed with a repeated id, so the first (newest) row wins.
      if (!item || seen.has(item.id)) {
        return false;
      }
      seen.add(item.id);
      return true;
    });
}

function renderItem(item) {
  const lines = [
    ["g:id", item.id],
    ["g:title", item.title],
    ["g:description", item.description],
    ["g:availability", item.availability],
    ["g:condition", item.condition],
    ["g:price", item.price],
    ["g:link", item.link],
    ["g:image_link", item.imageLink],
    ...item.additionalImageLinks.map((url) => ["g:additional_image_link", url]),
    ["g:brand", item.brand],
    ["g:google_product_category", item.googleProductCategory],
    ...(item.productType ? [["g:product_type", item.productType]] : [])
  ];

  return [
    "    <item>",
    ...lines.map(([tag, value]) => `      <${tag}>${escapeXml(value)}</${tag}>`),
    "    </item>"
  ].join("\n");
}

export function buildMetaCatalogXml(products = []) {
  const items = buildMetaCatalogItems(products);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${escapeXml(BRAND_NAME)}</title>`,
    `    <link>${escapeXml(SITE_URL)}</link>`,
    `    <description>${escapeXml(`${BRAND_NAME} Ready to Ship catalogue`)}</description>`,
    ...items.map(renderItem),
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");
}
