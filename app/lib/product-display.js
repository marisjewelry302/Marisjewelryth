const THAI_TEXT_PATTERN = /[\u0E00-\u0E7F]/;

export function hasThaiText(value) {
  return THAI_TEXT_PATTERN.test(String(value || ""));
}

// English display names by language-neutral kind. The shopping bag stores the kind
// and looks the name up when it renders, so a piece added in one language reads
// correctly in the other.
export const PUBLIC_PRODUCT_KIND_NAMES = Object.freeze({
  earrings: "Diamond Earrings",
  "wedding-band": "Wedding Band",
  ring: "Diamond Ring",
  pendant: "Diamond Pendant",
  bracelet: "Diamond Bracelet",
  piece: "Fine Jewelry Piece"
});

// `kindNames` is the language's own map (t.bag.kinds on the storefront), keyed
// like PUBLIC_PRODUCT_KIND_NAMES; anything it lacks falls back to English.
export function getPublicProductDisplayName(product = {}, kindNames = PUBLIC_PRODUCT_KIND_NAMES) {
  const kind = getPublicProductKind(product);

  return kindNames?.[kind] || PUBLIC_PRODUCT_KIND_NAMES[kind];
}

// Turns a stored English value ("Marquise", "White Gold", "Diamond") into the
// page language through the catalogue.values dictionary. Values the dictionary
// does not know stay as stored rather than being guessed at.
export function localizeCatalogueValue(text, group, values = {}) {
  const value = String(text || "").trim();
  const toKey = (word) => word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  if (!value || !values) {
    return value;
  }

  const direct = values[`${group}:${toKey(value)}`];

  if (direct) {
    return direct;
  }

  // "Round Brilliant" -> the leading word names the shape.
  const firstWord = values[`${group}:${toKey(value.split(/\s+/)[0] || "")}`];

  return firstWord || value;
}

export function getPublicProductKind(product = {}) {
  const sku = String(product.sku || "").toUpperCase();
  const searchText = [
    product.category,
    product.collection,
    product.slug,
    !hasThaiText(product.name) ? product.name : ""
  ].filter(Boolean).join(" ").toLowerCase();

  if (sku.startsWith("SE") || searchText.includes("earring")) {
    return "earrings";
  }

  if (
    sku.startsWith("WB")
    || sku.startsWith("MB")
    || sku.startsWith("MR")
    || sku.startsWith("MWB")
    || searchText.includes("wedding-band")
    || searchText.includes("wedding band")
  ) {
    return "wedding-band";
  }

  if (sku.startsWith("SR") || searchText.includes("ring") || searchText.includes("wedding-set")) {
    return "ring";
  }

  if (sku.startsWith("SN") || sku.startsWith("SP") || searchText.includes("necklace") || searchText.includes("pendant")) {
    return "pendant";
  }

  if (sku.startsWith("SB") || searchText.includes("bracelet")) {
    return "bracelet";
  }

  return "piece";
}

// Catalogue codes are entered by hand and most follow "SR 0101 ER", but a few
// arrive unspaced ("SR0033WS"). Normalising for display only keeps a product
// grid from looking untidy without rewriting the stored SKU.
const PRODUCT_CODE_PATTERN = /^([A-Z]{2,3})\s*(\d{3,4})\s*([A-Z]{0,3})$/;

export function parsePublicProductCode(sku) {
  const match = String(sku || "").trim().toUpperCase().match(PRODUCT_CODE_PATTERN);

  if (!match) {
    return null;
  }

  const [, prefix, digits, suffix] = match;
  return { prefix, digits, suffix };
}

export function formatPublicProductCode(sku) {
  const code = parsePublicProductCode(sku);

  if (!code) {
    return String(sku || "").trim().toUpperCase();
  }

  return [code.prefix, code.digits, code.suffix].filter(Boolean).join(" ");
}

// One design is catalogued once per form: "SR 0015 ER" the engagement ring,
// "SR 0015 WB" and "SR 0015 WS" its matching bands. Those siblings are the
// pieces a customer looking at one of them most plausibly wants next.
const SIBLING_SUFFIX_ORDER = ["ER", "WB", "WS"];

export function isRingProduct(product) {
  return ["ring", "wedding-band"].includes(getPublicProductKind(product));
}

export function getProductHeading(product, locale, kindNames, catalogueValues) {
  const parsed = parsePublicProductCode(product.sku);
  const code = parsed ? `${parsed.prefix} ${parsed.digits}` : formatPublicProductCode(product.sku);
  if (formatPublicProductCode(product.sku) === "SR 0098 ER") {
    return { code, name: "Marquise Hidden Halo Engagement Ring", language: "en" };
  }

  const storedName = getMeaningfulText(product.name);
  if (storedName && toPublicProductSlug(storedName) !== getPublicProductSlug(product)
    && hasThaiText(storedName) === (locale === "th")) {
    return { code, name: storedName };
  }

  const kind = getPublicProductDisplayName(product, kindNames);
  const shape = localizeCatalogueValue(getMeaningfulText(product.specs?.stoneShape), "shape", catalogueValues);
  const name = shape && !kind.toLowerCase().includes(shape.toLowerCase())
    ? (locale === "th" ? `${kind} ${shape}` : `${shape} ${kind}`)
    : kind;
  return { code: code || kind, name };
}

export function isSiblingProductCode(sku, otherSku) {
  const code = parsePublicProductCode(sku);
  const other = parsePublicProductCode(otherSku);

  return Boolean(
    code
    && other
    && code.prefix === other.prefix
    && code.digits === other.digits
    && code.suffix !== other.suffix
  );
}

export function compareSiblingProductCodes(leftSku, rightSku) {
  const rank = (sku) => {
    const index = SIBLING_SUFFIX_ORDER.indexOf(parsePublicProductCode(sku)?.suffix);
    return index === -1 ? SIBLING_SUFFIX_ORDER.length : index;
  };

  return rank(leftSku) - rank(rightSku);
}

export function getPublicProductAltText(product = {}, kindNames = PUBLIC_PRODUCT_KIND_NAMES) {
  return `${product.sku || "Maris"} ${getPublicProductDisplayName(product, kindNames)}`;
}

export function getPublicVariantDisplayName(variant = {}) {
  if (variant.variantName && !hasThaiText(variant.variantName)) {
    return variant.variantName;
  }

  const details = [
    variant.material,
    variant.size ? `Size ${variant.size}` : ""
  ].filter(Boolean);

  return details.length ? details.join(", ") : variant.sku || "Selected option";
}

// Upload file names ("... Th White Gold gallery image 2") are not descriptions,
// so alt text is rebuilt from the code, the piece name, the metal and the view.
// `labels` carries the page language's own metal and view words.
export function getPublicImageAltText(image = {}, productCode, productName, index = 0, labels = {}) {
  const view = labels.view || `view ${index + 1}`;

  return [productCode || "Maris", productName || "Fine Jewelry Piece", labels.metal, view]
    .filter(Boolean)
    .join(" ");
}

// A catalogue row that was never filled in arrives as "-" rather than empty, so
// a plain truthy check prints a stray dash where the copy should be. Facet
// building already skipped those values; this keeps the rendered page in step.
const BLANK_TEXT_VALUES = new Set(["-", "--", "---", "–", "—", "n/a", "na", "none", "tbd"]);

export function getMeaningfulText(value) {
  const text = String(value || "").trim();

  return BLANK_TEXT_VALUES.has(text.toLowerCase()) ? "" : text;
}

// Slugs are derived from the SKU when a product is created, but a few legacy
// rows store a shortened form ("sr-0015" for "SR 0015 ER"). The SKU is the one
// value every record carries, so it decides the canonical path and the older
// spellings redirect onto it instead of quietly serving a second URL.
export function toPublicProductSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getPublicProductSlug(product = {}) {
  return toPublicProductSlug(product.sku) || toPublicProductSlug(product.slug);
}

export function getPublicProductPath(product = {}) {
  const slug = getPublicProductSlug(product);

  return slug ? `/product/${slug}` : "/product";
}

// The display name only says what kind of piece it is ("Diamond Ring"), so on its
// own it repeats across dozens of products and the page titles collide in search
// results. The catalogue code is unique per piece, so it goes after the name.
export function getPublicProductSeoTitle(product = {}, kindNames = PUBLIC_PRODUCT_KIND_NAMES) {
  const displayName = getPublicProductDisplayName(product, kindNames);
  const code = formatPublicProductCode(product.sku);

  return code ? `${displayName} ${code}` : displayName;
}

// Uploads name each image "<product> <metal> <view>" (the admin reads both from
// the file name), so the alt text is what splits a gallery into metal sets.
export const PRODUCT_IMAGE_METALS = [
  { key: "white-gold", label: "White Gold", pattern: /\bwhite\s*gold\b/i },
  { key: "yellow-gold", label: "Yellow Gold", pattern: /\byellow\s*gold\b/i },
  { key: "rose-gold", label: "Rose Gold", pattern: /\brose\s*gold\b/i }
];

export const PRODUCT_IMAGE_VIEWS = [
  { key: "hero", label: "Main View", pattern: /\b(hero|main|primary)\b/i },
  { key: "top", label: "Top View", pattern: /\btop\b/i },
  { key: "front", label: "Front View", pattern: /\bfront\b/i },
  { key: "side", label: "Side View", pattern: /\bside\b/i },
  { key: "back", label: "Back View", pattern: /\bback\b/i }
];

export function getProductImageMetal(image = {}) {
  return PRODUCT_IMAGE_METALS.find((metal) => metal.pattern.test(image.altText || "")) || null;
}

export function getProductImageView(image = {}) {
  return PRODUCT_IMAGE_VIEWS.find((view) => view.pattern.test(image.altText || "")) || null;
}

// Main view first, then top, front, side, back. A metal-specific shot with no
// named view (most are tagged "Detail") is that metal's own photo, so it leads
// straight after the main view rather than trailing the shared angles.
function getViewOrder(image) {
  const view = getProductImageView(image);

  if (view) {
    return PRODUCT_IMAGE_VIEWS.indexOf(view);
  }

  return getProductImageMetal(image) ? 0.5 : PRODUCT_IMAGE_VIEWS.length;
}

// Returns one set per metal that has images, each ordered by getViewOrder.
// Images that name no metal belong to every set. A piece shot in a single
// metal (or none) comes back as one set, which the gallery shows without a
// metal switch.
export function groupProductImagesByMetal(images = [], coverImageUrl = "") {
  const sharedImages = images.filter((image) => !getProductImageMetal(image));
  const sets = PRODUCT_IMAGE_METALS
    .map((metal) => ({
      key: metal.key,
      label: metal.label,
      images: [
        ...images.filter((image) => getProductImageMetal(image)?.key === metal.key),
        ...sharedImages
      ].sort((left, right) => getViewOrder(left) - getViewOrder(right) || left.sortOrder - right.sortOrder)
    }))
    .filter((set) => set.images.length > sharedImages.length);

  if (sets.length < 2) {
    return [{ key: sets[0]?.key || "", label: sets[0]?.label || "", images }];
  }

  // Always White Gold, then Yellow Gold, then Rose Gold (PRODUCT_IMAGE_METALS
  // order), whichever metal the card cover happens to show.
  return sets;
}
