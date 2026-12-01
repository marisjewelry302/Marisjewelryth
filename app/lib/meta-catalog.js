// Product feed for Meta Commerce Manager (Facebook / Instagram Shopping product
// tags). Commerce Manager fetches /feeds/meta-catalog.xml on a schedule and each
// item links back to the product page here, where the customer orders.
//
// RSS 2.0 with the Google product namespace, which Meta reads as a data feed.
import { COLLECTIONS } from "./collections.js";
import {
  formatPublicProductCode,
  getMeaningfulText,
  getPublicProductKind,
  getPublicProductPath,
  getPublicProductSeoTitle
} from "./product-display.js";
import { BRAND_NAME, SITE_URL, absoluteUrl } from "./seo.js";

// Meta reads "in stock" as "can be ordered now". Every piece on the site can be
// ordered (Maris makes to order), so all listed pieces carry it.
const AVAILABILITY = "in stock";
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

function readPrice(product) {
  const price = Number(product.basePrice);
  return Number.isFinite(price) && price > 0 ? price : null;
}

function collectImageUrls(product) {
  const urls = [
    product.primaryImageUrl,
    product.coverImageUrl,
    ...(Array.isArray(product.images) ? product.images.map((image) => image.imageUrl) : [])
  ]
    .map((url) => String(url || "").trim())
    .filter(Boolean)
    .map(absoluteUrl)
    // Meta downloads the images itself, so only public http(s) URLs are usable.
    .filter((url) => /^https?:\/\//i.test(url));

  return [...new Set(urls)];
}

function buildDescription(product, title, collectionLabel) {
  const stored = getMeaningfulText(product.description);
  const text = stored
    || `${title} from ${collectionLabel || BRAND_NAME}. Made to order by Maris Jewelry in Bangkok; sizing, metal and delivery are confirmed with the atelier.`;

  return text.length > MAX_DESCRIPTION_LENGTH ? `${text.slice(0, MAX_DESCRIPTION_LENGTH - 1)}…` : text;
}

// A piece needs a price, a photo and a product page to be listed. Price-less
// pieces stay off the feed rather than carrying an invented price (the same rule
// as the product structured data).
export function toMetaCatalogItem(product = {}) {
  const sku = String(product.sku || "").trim();
  const price = readPrice(product);
  const images = collectImageUrls(product);
  const path = getPublicProductPath(product);

  if (!sku || price === null || images.length === 0 || path === "/product") {
    return null;
  }

  const title = getPublicProductSeoTitle(product);
  const collectionLabel = COLLECTIONS[product.collection]?.title || getMeaningfulText(product.category) || "";

  return {
    id: formatPublicProductCode(sku),
    title,
    description: buildDescription(product, title, collectionLabel),
    availability: AVAILABILITY,
    condition: "new",
    price: `${price.toFixed(2)} THB`,
    link: absoluteUrl(path),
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
    `    <description>${escapeXml(`${BRAND_NAME} product catalogue`)}</description>`,
    ...items.map(renderItem),
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");
}
