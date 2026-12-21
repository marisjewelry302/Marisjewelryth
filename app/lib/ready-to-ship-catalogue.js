import { getPublicProductKind, getPublicProductSlug } from "./product-display.js";

export const READY_TO_SHIP_PATH = "/ready-to-ship";

export const READY_TO_SHIP_CATEGORIES = [
  { key: "ring", collection: "rings", aliases: ["rings", "ring"] },
  { key: "earring", collection: "earrings", aliases: ["earrings", "earring"] },
  { key: "wedding-band", collection: "wedding-bands", aliases: ["wedding-bands", "wedding-band", "mens-wedding-bands", "mens-wedding-band"] },
  { key: "wedding-set", collection: "wedding-set", aliases: ["wedding-set", "wedding-sets"] },
  { key: "engagement-ring", collection: "engagement-ring", aliases: ["engagement-ring", "engagement-rings"] },
  { key: "necklace-and-pendant", collection: "necklaces-pendants", aliases: ["necklaces-pendants", "necklaces-and-pendants", "necklace-and-pendant", "necklace", "pendant"] }
];

export function getReadyToShipCategory(key) {
  return READY_TO_SHIP_CATEGORIES.find((category) => category.key === key);
}

export function getReadyToShipProductCategory(product) {
  // The collection distinguishes engagement rings and bands from general rings.
  const key = String(product.collection || product.category || "")
    .trim().toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-");
  return READY_TO_SHIP_CATEGORIES.find((category) => category.aliases.includes(key));
}

export function getReadyToShipCategoryPath(category, base = READY_TO_SHIP_PATH) {
  return category ? `${base}/category/${category.key}` : base;
}

export function canSelectReadyToShipRingSize(product) {
  return product.readyToShipSpecs?.readyToShipResizable === true
    && ["ring", "wedding-band"].includes(getPublicProductKind(product));
}

export function getReadyToShipProductPath(product) {
  const slug = getPublicProductSlug(product);
  return slug ? `${READY_TO_SHIP_PATH}/product/${slug}` : READY_TO_SHIP_PATH;
}
