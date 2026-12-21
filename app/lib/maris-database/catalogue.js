// Product records: normalizers, storefront and admin reads, best-seller slots, and product writes.

import { createSupabaseAdminClient, getSupabaseAdminConfig } from "./connection.js";
import { cleanOptionalText, parseMoneyAmount } from "./shared.js";
import {
  compareSiblingProductCodes,
  isSiblingProductCode,
  parsePublicProductCode,
  toPublicProductSlug
} from "../product-display.js";
import { getProductStyleFinder, getProductStyleFinderEvidence } from "../product-style-finder.js";
import {
  readStoredProductStyleFinder,
  saveStoredProductStyleFinder,
  STYLE_FINDER_SETTING_PREFIX
} from "./product-style-finder-store.js";
import { normalizeGemReport, toPublicGemReport } from "../gem-report.js";
import { normalizeVideoPosition } from "../product-media.js";
import { parseReadyToShipSpec, READY_TO_SHIP_SPEC_FIELDS } from "../ready-to-ship-specs.js";
import { getProductImageMetal, getProductImageView, groupProductImagesByMetal } from "../product-display.js";
import { removeDeletedProductMedia } from "./product-media.js";

const BEST_SELLER_SETTING_KEY = "home_best_sellers";

const BEST_SELLER_SLOT_LIMIT = 7;

const CATALOGUE_PAGE_SIZE = 500;

const READY_TO_SHIP_DETAILS_SELECT = `
  ready_to_ship_price_usd,
  ready_to_ship_price_thb,
  ready_to_ship_description,
  ready_to_ship_excludes_center_stone,
  ${READY_TO_SHIP_SPEC_FIELDS.map(({ column }) => column).join(",\n  ")}
`;

function readReadyToShipDetails(row) {
  return {
    readyToShipPriceUsd: parseMoneyAmount(row.ready_to_ship_price_usd),
    readyToShipPriceThb: parseMoneyAmount(row.ready_to_ship_price_thb),
    readyToShipDescription: row.ready_to_ship_description || "",
    readyToShipExcludesCenterStone: row.ready_to_ship_excludes_center_stone === true,
    readyToShipConfirmCenterStone: row.ready_to_ship_excludes_center_stone === null,
    readyToShipSpecs: Object.fromEntries(READY_TO_SHIP_SPEC_FIELDS
      .filter(({ column }) => row[column] != null && row[column] !== "")
      .map(({ name, column }) => [name, row[column]]))
  };
}

function buildReadyToShipDetailsPayload(input) {
  const payload = {};

  for (const [field, column] of [
    ["readyToShipPriceUsd", "ready_to_ship_price_usd"],
    ["readyToShipPriceThb", "ready_to_ship_price_thb"]
  ]) {
    const value = input[field];
    if (value === undefined) continue;

    const text = String(value ?? "").trim();
    if (text && (!/^\d{1,12}$/.test(text) || Number(text) <= 0)) {
      throw Object.assign(new Error("Ready to Ship prices must be positive whole numbers (up to 12 digits)."), { status: 400 });
    }

    payload[column] = text ? Number(text) : null;
  }

  if (input.readyToShipDescription !== undefined) {
    payload.ready_to_ship_description = cleanOptionalText(input.readyToShipDescription);
  }

  if (input.readyToShipExcludesCenterStone !== undefined) {
    payload.ready_to_ship_excludes_center_stone = input.readyToShipExcludesCenterStone === null
      ? null
      : input.readyToShipExcludesCenterStone === true;
  }

  for (const field of READY_TO_SHIP_SPEC_FIELDS) {
    if (input[field.name] !== undefined) {
      payload[field.column] = parseReadyToShipSpec(field, input[field.name]);
    }
  }

  return payload;
}

const ADMIN_CATALOGUE_SELECT = `
  id,
  sku,
  slug,
  name,
  category,
  collection,
  collection_name,
  description,
  stone_type,
  carat_weight,
  stone_shape,
  gem_report,
  status,
  base_price,
  compare_at_price,
  ready_to_ship,
  ${READY_TO_SHIP_DETAILS_SELECT},
  cover_image_url,
  hover_image_url,
  video_url,
  video_poster_url,
  video_position,
  stock_quantity,
  reserved_quantity,
  updated_at,
  product_variants (
    id,
    sku,
    variant_name,
    material,
    size,
    stock_quantity,
    is_active
  ),
  product_images (
    id,
    image_url,
    alt_text,
    sort_order,
    is_primary,
    source
  )
`;

const PUBLIC_CATALOGUE_SELECT = `
  id,
  sku,
  slug,
  name,
  category,
  collection,
  collection_name,
  description,
  stone_type,
  carat_weight,
  stone_shape,
  status,
  base_price,
  cover_image_url,
  hover_image_url,
  video_url,
  video_poster_url,
  video_position,
  product_variants (
    id,
    sku,
    variant_name,
    material,
    size,
    is_active
  ),
  product_images (
    id,
    image_url,
    alt_text,
    sort_order,
    is_primary
  )
`;

// The stone list is only drawn on the product page, so catalogue listings and
// the public catalogue API leave it out.
const PUBLIC_PRODUCT_DETAIL_SELECT = `
  gem_report,
  ready_to_ship,
  ${READY_TO_SHIP_DETAILS_SELECT},
  ${PUBLIC_CATALOGUE_SELECT}
`;

// Sample-piece specs shown on the product page, keyed by the name the admin
// form sends and mapped to their products columns. The metal is not a spec:
// customers pick it from the gallery's metal sets.
const PRODUCT_SPEC_COLUMNS = {
  caratWeight: "carat_weight",
  stoneType: "stone_type",
  stoneShape: "stone_shape"
};

function normalizeProductSpecs(row) {
  return Object.fromEntries(Object.entries(PRODUCT_SPEC_COLUMNS).map(([key, column]) => [
    key,
    cleanOptionalText(row[column]) || ""
  ]));
}

// Only the spec keys the caller sent become columns, so a partial update
// leaves the others untouched.
function buildProductSpecsPayload(input = {}) {
  const specs = input.specs && typeof input.specs === "object" ? input.specs : {};

  return Object.fromEntries(Object.entries(PRODUCT_SPEC_COLUMNS)
    .filter(([key]) => specs[key] !== undefined)
    .map(([key, column]) => [column, cleanOptionalText(specs[key])]));
}

// gemReport left undefined keeps the stored report; null or a report with no
// stone lines clears it.
function buildGemReportPayload(input = {}) {
  if (input.gemReport === undefined) {
    return {};
  }

  const report = normalizeGemReport(input.gemReport);

  return {
    gem_report: report && { ...report, importedAt: report.importedAt || new Date().toISOString() }
  };
}

function normalizeVariant(row) {
  return {
    id: row.id,
    sku: row.sku || "",
    variantName: row.variant_name || "",
    material: row.material || "",
    size: row.size || "",
    stockQuantity: Number(row.stock_quantity) || 0,
    isActive: row.is_active !== false
  };
}

function normalizeImage(row) {
  return {
    id: row.id,
    imageUrl: row.image_url || "",
    altText: row.alt_text || "",
    sortOrder: Number(row.sort_order) || 0,
    isPrimary: row.is_primary === true,
    source: row.source || "manual"
  };
}

const ADMIN_PRODUCT_COLLECTION_ALIASES = Object.freeze({
  ws: "wedding-set",
  "wedding-set": "wedding-set",
  "wedding-sets": "wedding-set",
  er: "engagement-ring",
  "engagement-ring": "engagement-ring",
  "engagement-rings": "engagement-ring",
  wb: "wedding-bands",
  "wedding-band": "wedding-bands",
  "wedding-bands": "wedding-bands",
  mb: "mens-wedding-bands",
  mwb: "mens-wedding-bands",
  mr: "mens-wedding-bands",
  "mens-ring": "mens-wedding-bands",
  "mens-rings": "mens-wedding-bands",
  "mens-wedding-band": "mens-wedding-bands",
  "mens-wedding-bands": "mens-wedding-bands",
  "men-s-wedding-band": "mens-wedding-bands",
  "men-s-wedding-bands": "mens-wedding-bands",
  np: "necklaces-pendants",
  necklace: "necklaces-pendants",
  necklaces: "necklaces-pendants",
  pendant: "necklaces-pendants",
  pendants: "necklaces-pendants",
  "necklaces-pendants": "necklaces-pendants",
  br: "bracelets",
  bracelet: "bracelets",
  bracelets: "bracelets",
  ea: "earrings",
  earring: "earrings",
  earrings: "earrings",
  se: "earrings",
  rg: "rings",
  sg: "rings",
  sr: "rings",
  ring: "rings",
  rings: "rings"
});

const ADMIN_RING_COLLECTIONS = new Set([
  "engagement-ring",
  "wedding-bands",
  "mens-wedding-bands",
  "rings"
]);

function slugifyAdminProductValue(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeAdminProductCollection(value) {
  const normalized = slugifyAdminProductValue(value);

  return ADMIN_PRODUCT_COLLECTION_ALIASES[normalized] || "";
}

function normalizeAdminProductSku(value) {
  return String(value || "").trim().toUpperCase();
}

function normalizeAdminProductCategory({ category, collection }) {
  const collectionKey = normalizeAdminProductCollection(collection) || normalizeAdminProductCollection(category);

  if (collectionKey === "wedding-set") {
    return "Wedding Set";
  }

  if (ADMIN_RING_COLLECTIONS.has(collectionKey)) {
    return "Rings";
  }

  return cleanOptionalText(category) || "";
}

function normalizeBestSellerProductIds(value, limit = BEST_SELLER_SLOT_LIMIT) {
  const source = Array.isArray(value)
    ? value
    : Array.isArray(value?.productIds)
      ? value.productIds
      : [];

  return Array.from(new Set(
    source
      .map((productId) => String(productId || "").trim())
      .filter(Boolean)
  )).slice(0, limit);
}

function normalizeAdminProductStatus(value) {
  const status = String(value || "").trim().toLowerCase();

  if (status === "ready" || status === "preorder" || status === "sold out") {
    return "active";
  }

  if (status === "hidden") {
    return "archived";
  }

  if (["draft", "active", "archived"].includes(status)) {
    return status;
  }

  return "draft";
}

function sortImages(left, right) {
  if (left.isPrimary !== right.isPrimary) {
    return left.isPrimary ? -1 : 1;
  }

  return left.sortOrder - right.sortOrder;
}

// The card's cover and hover images and the turntable video live on the product
// row (migration 20260921000000). The gallery in product_images is the product
// page's set of views; a product saved before it had a cover still shows its
// first gallery image on the card.
// A piece photographed in several metals shows its first metal on the card
// (White, then Yellow, then Rose) even when the stored cover was shot in
// another one: the cover keeps its own view, swapped for the same view there.
function pickCardImageUrl(coverImageUrl, images) {
  const sets = groupProductImagesByMetal(images, coverImageUrl);
  const cover = images.find((image) => image.imageUrl === coverImageUrl);
  const coverMetal = getProductImageMetal(cover || {});

  // A piece with no cover falls back to its first gallery image, which is
  // whatever metal was uploaded first - so it takes the first metal's lead too.
  if (sets.length >= 2 && !cover && !coverImageUrl) {
    return sets[0].images[0]?.imageUrl || images[0]?.imageUrl || "";
  }

  if (sets.length < 2 || !coverMetal || coverMetal.key === sets[0].key) {
    return coverImageUrl || images[0]?.imageUrl || "";
  }

  const coverView = getProductImageView(cover);
  const sameView = coverView
    ? sets[0].images.find((image) => getProductImageView(image)?.key === coverView.key && getProductImageMetal(image))
    : null;

  return (sameView || sets[0].images[0])?.imageUrl || coverImageUrl;
}

function normalizeProductMedia(row, images) {
  const coverImageUrl = cleanOptionalText(row.cover_image_url) || "";
  const hoverImageUrl = cleanOptionalText(row.hover_image_url) || "";
  const videoUrl = cleanOptionalText(row.video_url) || "";

  return {
    coverImageUrl,
    hoverImageUrl,
    primaryImageUrl: pickCardImageUrl(coverImageUrl, images),
    videoUrl,
    videoPosterUrl: videoUrl ? cleanOptionalText(row.video_poster_url) || "" : "",
    videoPosition: normalizeVideoPosition(row.video_position)
  };
}

function normalizeProduct(row, storedStyleFinder) {
  const variants = Array.isArray(row.product_variants)
    ? row.product_variants.map(normalizeVariant)
    : [];
  const images = Array.isArray(row.product_images)
    ? row.product_images.map(normalizeImage).sort(sortImages)
    : [];
  const media = normalizeProductMedia(row, images);
  const collectionName = cleanOptionalText(row.collection_name) || "";
  const specs = normalizeProductSpecs(row);
  const gemReport = normalizeGemReport(row.gem_report);
  const product = { ...row, specs, gemReport, images };

  return {
    styleFinder: getProductStyleFinder(product, storedStyleFinder),
    styleFinderEvidence: getProductStyleFinderEvidence(product),
    id: row.id,
    sku: row.sku || "",
    slug: row.slug || "",
    name: row.name || "",
    category: row.category || "",
    collection: row.collection || "",
    collectionName,
    description: cleanOptionalText(row.description) || "",
    specs,
    gemReport,
    status: row.status || "draft",
    basePrice: row.base_price === null || row.base_price === undefined ? null : Number(row.base_price),
    compareAtPrice: row.compare_at_price === null || row.compare_at_price === undefined ? null : Number(row.compare_at_price),
    readyToShip: row.ready_to_ship === true,
    ...readReadyToShipDetails(row),
    stockQuantity: Number(row.stock_quantity) || 0,
    reservedQuantity: Number(row.reserved_quantity) || 0,
    stockQty: Number(row.stock_quantity) || 0,
    reservedQty: Number(row.reserved_quantity) || 0,
    updatedAt: row.updated_at || null,
    ...media,
    imageCount: images.length,
    variantCount: variants.length,
    totalStock: variants.reduce((total, variant) => total + variant.stockQuantity, 0),
    variants,
    images
  };
}

function normalizePublicVariant(row) {
  return {
    id: row.id,
    sku: row.sku || "",
    variantName: row.variant_name || "",
    material: row.material || "",
    size: row.size || ""
  };
}

function normalizePublicImage(row) {
  return {
    id: row.id,
    imageUrl: row.image_url || "",
    altText: row.alt_text || "",
    sortOrder: Number(row.sort_order) || 0,
    isPrimary: row.is_primary === true
  };
}

function normalizePublicProduct(row) {
  const variants = Array.isArray(row.product_variants)
    ? row.product_variants.filter((variant) => variant.is_active !== false).map(normalizePublicVariant)
    : [];
  const images = Array.isArray(row.product_images)
    ? row.product_images.map(normalizePublicImage).sort(sortImages)
    : [];
  const media = normalizeProductMedia(row, images);
  const specs = normalizeProductSpecs(row);

  return {
    id: row.id,
    sku: row.sku || "",
    slug: row.slug || "",
    name: row.name || "",
    category: row.category || "",
    collection: row.collection || "",
    collectionName: cleanOptionalText(row.collection_name) || "",
    description: cleanOptionalText(row.description) || "",
    specs,
    gemReport: toPublicGemReport(row.gem_report),
    status: row.status || "active",
    basePrice: row.base_price === null || row.base_price === undefined ? null : Number(row.base_price),
    ...media,
    images,
    variants
  };
}

// Reads every row a catalogue query matches. Supabase caps one response, so the
// query is paged with .range() until a short page comes back. A finite `limit`
// keeps the single bounded query for callers that only want the newest few.
async function readCataloguePages(buildQuery, limit) {
  if (Number.isFinite(limit)) {
    return buildQuery().limit(limit);
  }

  const rows = [];

  for (let from = 0; ; from += CATALOGUE_PAGE_SIZE) {
    const { data, error } = await buildQuery().range(from, from + CATALOGUE_PAGE_SIZE - 1);

    if (error) {
      return { data: null, error };
    }

    const page = Array.isArray(data) ? data : [];
    rows.push(...page);

    if (page.length < CATALOGUE_PAGE_SIZE) {
      return { data: rows, error: null };
    }
  }
}

async function readStyleFinderByProductId(supabase, products) {
  if (!products.length) return new Map();

  const { data, error } = await readCataloguePages(() => supabase.from("settings")
    .select("key, value")
    .like("key", STYLE_FINDER_SETTING_PREFIX + "%")
    .order("key"), null);
  if (error) throw new Error(error.message || "Ring Style Finder catalogue attributes could not be loaded.");

  return new Map(data.map(({ key, value }) => [key.slice(STYLE_FINDER_SETTING_PREFIX.length), value]));
}

export async function readAdminCatalogueProducts({ env = process.env, client, limit = null, readyToShipOnly = false } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return {
      isConfigured: false,
      projectRef: config.projectRef,
      missingEnv: config.missingEnv,
      products: [],
      checkedAt: new Date().toISOString()
    };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const { data, error } = await readCataloguePages(
    () => {
      const query = supabase
        .from("products")
        .select(ADMIN_CATALOGUE_SELECT)
        .order("updated_at", { ascending: false })
        .order("id");
      return readyToShipOnly ? query.eq("ready_to_ship", true) : query;
    },
    limit
  );

  if (error) {
    throw new Error(error.message || "Supabase catalogue products could not be loaded.");
  }

  const rows = Array.isArray(data) ? data : [];
  const styleFinder = await readStyleFinderByProductId(supabase, rows);
  return {
    isConfigured: true,
    projectRef: config.projectRef,
    missingEnv: [],
    products: rows.map((row) => normalizeProduct(row, styleFinder.get(row.id))),
    checkedAt: new Date().toISOString()
  };
}

// One product in the same shape the product list uses, so a route that changed
// it (images, media) can hand the fresh row back and the admin page can patch
// just that product instead of reloading the whole catalogue. null when the
// product does not exist.
export async function readAdminCatalogueProduct(productId, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    throw new Error(`Supabase admin database is not configured. Set ${config.missingEnv.join(", ")}.`);
  }

  const supabase = client || createSupabaseAdminClient(env);
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_CATALOGUE_SELECT)
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Product could not be loaded.");
  }

  return data ? normalizeProduct(data, await readStoredProductStyleFinder(supabase, productId)) : null;
}

export async function readPublicCatalogueProducts({ env = process.env, client, limit = null } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return {
      source: "supabase",
      status: "unavailable",
      projectRef: config.projectRef,
      missingEnv: config.missingEnv,
      products: [],
      checkedAt: new Date().toISOString()
    };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const { data, error } = await readCataloguePages(
    () => supabase
      .from("products")
      .select(PUBLIC_CATALOGUE_SELECT)
      .eq("status", "active")
      .order("updated_at", { ascending: false })
      .order("id"),
    limit
  );

  if (error) {
    throw new Error(error.message || "Supabase public catalogue products could not be loaded.");
  }

  const products = Array.isArray(data) ? data.map(normalizePublicProduct) : [];
  const styleFinder = await readStyleFinderByProductId(supabase, products);
  for (const product of products) {
    product.styleFinder = getProductStyleFinder(product, styleFinder.get(product.id));
  }

  return {
    source: "supabase",
    status: products.length > 0 ? "ready" : "empty",
    projectRef: config.projectRef,
    missingEnv: [],
    products,
    checkedAt: new Date().toISOString()
  };
}

// Ready to Ship lists pieces the atelier holds in stock. It reads its own
// columns (ready_to_ship, compare_at_price, stock) apart from the shared public
// select, so a database that has not had the ready-to-ship migration yet only
// loses this page instead of every catalogue listing. A piece appears while it
// is active, flagged ready to ship, and has at least one unreserved unit.
const READY_TO_SHIP_SELECT = `
  ${PUBLIC_CATALOGUE_SELECT},
  ${READY_TO_SHIP_DETAILS_SELECT},
  compare_at_price,
  stock_quantity,
  reserved_quantity
`;

function selectAvailableReadyToShip(supabase) {
  return supabase.from("products").select(READY_TO_SHIP_SELECT)
    .eq("status", "active")
    .eq("ready_to_ship", true)
    .gt("stock_quantity", 0);
}

function normalizeReadyToShipProduct(row) {
  const product = normalizePublicProduct(row);
  const details = readReadyToShipDetails(row);
  const lead = product.images.find((image) => image.imageUrl === product.coverImageUrl) || product.images[0];
  const taggedMetals = new Set(product.images.map((image) => getProductImageMetal(image)?.key).filter(Boolean));
  const metal = details.readyToShipSpecs.readyToShipMetalColor
    || getProductImageMetal(lead)?.key
    || (taggedMetals.size === 1 ? [...taggedMetals][0] : "");
  const images = product.images.filter((image) => {
    const imageMetal = getProductImageMetal(image)?.key;
    return !imageMetal || imageMetal === metal;
  });
  const filtered = images.length !== product.images.length;
  const cover = product.images.find((image) => image.imageUrl === product.coverImageUrl);
  const coverImageUrl = cover && !images.includes(cover) ? "" : product.coverImageUrl;

  return {
    ...product,
    ...details,
    images,
    coverImageUrl,
    primaryImageUrl: filtered ? pickCardImageUrl(coverImageUrl, images) : product.primaryImageUrl,
    videoUrl: filtered ? "" : product.videoUrl,
    compareAtPrice: parseMoneyAmount(row.compare_at_price),
    availableQuantity: Math.max(0, (Number(row.stock_quantity) || 0) - (Number(row.reserved_quantity) || 0))
  };
}

export async function readReadyToShipProducts({ env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return { status: "unavailable", products: [] };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const { data, error } = await readCataloguePages(
    () => selectAvailableReadyToShip(supabase)
      .order("updated_at", { ascending: false })
      .order("id"),
    null
  );

  if (error) {
    return { status: "unavailable", products: [] };
  }

  const products = (Array.isArray(data) ? data : [])
    .map(normalizeReadyToShipProduct)
    .filter((product) => product.availableQuantity > 0);

  return { status: products.length > 0 ? "ready" : "empty", products };
}

export async function readReadyToShipProductBySlug(slug, { env = process.env, client } = {}) {
  if (!getSupabaseAdminConfig(env).isConfigured || !String(slug || "").trim()) return null;
  const supabase = client || createSupabaseAdminClient(env);
  const row = await findPublicProductRow(String(slug).trim(), () => selectAvailableReadyToShip(supabase));
  const product = row ? normalizeReadyToShipProduct(row) : null;
  return product?.availableQuantity > 0 ? product : null;
}

export async function readAdminBestSellerSettings({ env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return {
      isConfigured: false,
      projectRef: config.projectRef,
      missingEnv: config.missingEnv,
      productIds: [],
      checkedAt: new Date().toISOString()
    };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const { data, error } = await supabase
    .from("settings")
    .select("value")
    .eq("key", BEST_SELLER_SETTING_KEY)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Best Seller settings could not be loaded.");
  }

  return {
    isConfigured: true,
    projectRef: config.projectRef,
    missingEnv: [],
    productIds: normalizeBestSellerProductIds(data?.value),
    checkedAt: new Date().toISOString()
  };
}

export async function updateAdminBestSellerSettings(productIds, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    throw new Error(`Supabase admin database is not configured. Set ${config.missingEnv.join(", ")}.`);
  }

  const normalizedProductIds = normalizeBestSellerProductIds(productIds);
  const supabase = client || createSupabaseAdminClient(env);
  const value = {
    productIds: normalizedProductIds,
    updatedAt: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("settings")
    .upsert({
      key: BEST_SELLER_SETTING_KEY,
      value,
      updated_at: new Date().toISOString()
    }, { onConflict: "key" })
    .select("value")
    .single();

  if (error) {
    throw new Error(error.message || "Best Seller settings could not be saved.");
  }

  return {
    isConfigured: true,
    projectRef: config.projectRef,
    missingEnv: [],
    productIds: normalizeBestSellerProductIds(data?.value || value),
    checkedAt: new Date().toISOString()
  };
}

export async function readPublicBestSellerProducts({ env = process.env, client, limit = BEST_SELLER_SLOT_LIMIT } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return {
      source: "supabase",
      status: "unavailable",
      projectRef: config.projectRef,
      missingEnv: config.missingEnv,
      products: [],
      checkedAt: new Date().toISOString()
    };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const settings = await readAdminBestSellerSettings({ env, client: supabase });
  const productIds = settings.productIds.slice(0, limit);

  if (!productIds.length) {
    return {
      source: "supabase",
      status: "empty",
      projectRef: config.projectRef,
      missingEnv: [],
      products: [],
      checkedAt: new Date().toISOString()
    };
  }

  const { data, error } = await supabase
    .from("products")
    .select(PUBLIC_CATALOGUE_SELECT)
    .eq("status", "active")
    .in("id", productIds)
    .limit(productIds.length);

  if (error) {
    throw new Error(error.message || "Supabase best seller products could not be loaded.");
  }

  const productOrder = new Map(productIds.map((productId, index) => [productId, index]));
  const products = (Array.isArray(data) ? data.map(normalizePublicProduct) : [])
    .sort((left, right) => (
      (productOrder.get(left.id) ?? Number.MAX_SAFE_INTEGER)
      - (productOrder.get(right.id) ?? Number.MAX_SAFE_INTEGER)
    ));

  return {
    source: "supabase",
    status: products.length > 0 ? "ready" : "empty",
    projectRef: config.projectRef,
    missingEnv: [],
    products,
    checkedAt: new Date().toISOString()
  };
}

async function findPublicProductRow(normalized, selectActiveProducts) {
  const slugCandidate = toPublicProductSlug(normalized);
  // A request can arrive as the stored slug, the SKU itself, or the SKU written
  // as a slug. Each spelling has to find the piece so no catalogue link 404s;
  // the product page then redirects the non-canonical ones onto one URL.
  const skuCandidates = [...new Set([
    normalized.toUpperCase(),
    slugCandidate.replace(/-/g, " ").toUpperCase()
  ].filter(Boolean))];

  let data = null;

  if (slugCandidate) {
    const bySlug = await selectActiveProducts().eq("slug", slugCandidate).limit(1).maybeSingle();

    if (bySlug.error) {
      throw new Error(bySlug.error.message || "Supabase product could not be loaded.");
    }

    data = bySlug.data;
  }

  if (!data && skuCandidates.length) {
    const bySku = await selectActiveProducts().in("sku", skuCandidates).limit(1).maybeSingle();

    if (bySku.error) {
      throw new Error(bySku.error.message || "Supabase product could not be loaded.");
    }

    data = bySku.data;
  }

  return data;
}

export async function readPublicProductBySlug(slugOrSku, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);
  const normalized = String(slugOrSku || "").trim();

  if (!config.isConfigured || !normalized) {
    return { source: "supabase", status: "unavailable", product: null };
  }

  const supabase = client || createSupabaseAdminClient(env);
  const data = await findPublicProductRow(normalized, () => supabase
    .from("products")
    .select(PUBLIC_PRODUCT_DETAIL_SELECT)
    .eq("status", "active"));

  return {
    source: "supabase",
    status: data ? "ready" : "not_found",
    product: data ? {
      ...normalizePublicProduct(data),
      readyToShip: data.ready_to_ship === true,
      ...readReadyToShipDetails(data)
    } : null
  };
}

export async function readRelatedPublicProducts(collection, excludeId, { env = process.env, client, limit = 4, sku } = {}) {
  const config = getSupabaseAdminConfig(env);

  if (!config.isConfigured) {
    return { source: "supabase", status: "unavailable", products: [] };
  }

  const supabase = client || createSupabaseAdminClient(env);
  // Siblings of the same design ("SR 0015 ER" next to "SR 0015 WB") come first,
  // whatever collection they sit in; the rest of the row is filled from the
  // piece's own collection. SKUs are hand-entered with or without spaces, so
  // the database match is loose and the exact code comparison happens here.
  const code = parsePublicProductCode(sku);

  function selectCollection() {
    // The sibling count is no longer known when this query is built, so it asks
    // for enough rows to fill the row even if every sibling also belongs to this
    // collection and is dropped as a duplicate below.
    const query = supabase
      .from("products")
      .select(PUBLIC_CATALOGUE_SELECT)
      .eq("status", "active")
      .limit(limit * 2 + 1);

    return collection ? query.eq("collection", collection) : query;
  }

  // Both lookups leave together. Waiting for the siblings before asking for the
  // collection put a second Supabase round trip in front of the page's TTFB,
  // and the collection rows are cheap enough to fetch even in the uncommon case
  // where the siblings fill the row on their own.
  const [bySku, byCollection] = await Promise.all([
    code
      ? supabase
        .from("products")
        .select(PUBLIC_CATALOGUE_SELECT)
        .eq("status", "active")
        .ilike("sku", `${code.prefix}%${code.digits}%`)
        .limit(limit * 3)
      : null,
    selectCollection()
  ]);

  if (bySku?.error) {
    throw new Error(bySku.error.message || "Supabase related products could not be loaded.");
  }

  if (byCollection.error) {
    throw new Error(byCollection.error.message || "Supabase related products could not be loaded.");
  }

  const siblings = (Array.isArray(bySku?.data) ? bySku.data.map(normalizePublicProduct) : [])
    .filter((item) => item.id !== excludeId && isSiblingProductCode(sku, item.sku))
    .sort((left, right) => compareSiblingProductCodes(left.sku, right.sku));

  const sameCollection = siblings.length < limit && Array.isArray(byCollection.data)
    ? byCollection.data.map(normalizePublicProduct)
    : [];

  const seen = new Set([excludeId]);
  const products = [...siblings, ...sameCollection]
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    })
    .slice(0, limit);

  return { source: "supabase", status: "ready", products };
}

// camelCase media fields in, snake_case columns out. A field left undefined is
// not written; an empty string clears the column.
const PRODUCT_MEDIA_URL_FIELDS = Object.freeze({
  coverImageUrl: "cover_image_url",
  hoverImageUrl: "hover_image_url",
  videoUrl: "video_url",
  videoPosterUrl: "video_poster_url"
});

function toProductMediaPayload(input = {}) {
  const payload = {};

  for (const [field, column] of Object.entries(PRODUCT_MEDIA_URL_FIELDS)) {
    if (input[field] !== undefined) {
      payload[column] = cleanOptionalText(input[field]) || null;
    }
  }

  if (input.videoPosition !== undefined) {
    payload.video_position = normalizeVideoPosition(input.videoPosition);
  }

  return payload;
}

// Postgres 23505 on products.sku: say which SKU clashed instead of the raw constraint name.
function toProductWriteError(error, fallback, sku) {
  const isDuplicateSku = error?.code === "23505" && /sku/i.test(`${error.message} ${error.details || ""}`);

  if (isDuplicateSku) {
    const label = sku ? `SKU "${sku}"` : "This SKU";
    const failure = new Error(`${label} already exists. Use a different SKU (e.g. add ER / WB), or edit the existing product.`);
    failure.status = 409;
    return failure;
  }

  const isDuplicateSlug = error?.code === "23505" && /products_slug_key|\(slug\)/i.test(`${error.message} ${error.details || ""}`);

  if (isDuplicateSlug) {
    const failure = new Error(
      "Another product already uses this URL slug (it is built from the SKU, so a SKU like \"R 0050\" and \"R-0050\" clash). Change the slug or SKU, or edit the existing product."
    );
    failure.status = 409;
    return failure;
  }

  return new Error(error?.message || fallback);
}

export async function createAdminProduct(product, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);
  if (!config.isConfigured) {
    throw new Error(`Supabase admin database is not configured. Set ${config.missingEnv.join(", ")}.`);
  }

  const supabase = client || createSupabaseAdminClient(env);
  const status = normalizeAdminProductStatus(product.status);
  const sku = normalizeAdminProductSku(product.sku);
  const collection = normalizeAdminProductCollection(product.collection || product.ringType || product.category) || null;
  const collectionName = cleanOptionalText(product.collectionName) || null;
  const imageUrl = cleanOptionalText(product.imageUrl || product.primaryImageUrl || product.image);
  const payload = Object.fromEntries(Object.entries({
    sku,
    slug: product.slug || sku.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    name: product.name,
    category: normalizeAdminProductCategory({ category: product.category, collection }),
    collection,
    collection_name: collectionName,
    description: cleanOptionalText(product.description),
    ...buildProductSpecsPayload(product),
    ...buildGemReportPayload(product),
    base_price: parseMoneyAmount(product.price) ?? null,
    compare_at_price: parseMoneyAmount(product.compareAtPrice) ?? null,
    ready_to_ship: product.readyToShip === true,
    ...buildReadyToShipDetailsPayload(product),
    status,
    stock_quantity: Number(product.stockQty) || 0,
    reserved_quantity: Number(product.reservedQty) || 0,
    // The first image a product is created with also dresses its card.
    cover_image_url: imageUrl || undefined,
    ...toProductMediaPayload(product)
  }).filter(([, value]) => value !== undefined));

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select(ADMIN_CATALOGUE_SELECT)
    .single();

  if (error) {
    throw toProductWriteError(error, "Product could not be created.", sku);
  }

  if (imageUrl) {
    const imagePayload = {
      product_id: data.id,
      image_url: imageUrl,
      alt_text: cleanOptionalText(product.imageAlt || product.altText) || `${product.name} main image`,
      sort_order: 0,
      is_primary: true,
      source: product.imageSource || "manual"
    };
    const imageResult = await supabase
      .from("product_images")
      .insert(imagePayload);

    if (imageResult.error) {
      throw new Error(imageResult.error.message || "Product image could not be created.");
    }
  }

  const styleFinder = product.styleFinder === undefined
    ? undefined
    : await saveStoredProductStyleFinder(supabase, data.id, product.styleFinder);
  return normalizeProduct(data, styleFinder);
}

export async function updateAdminProduct(productId, updates, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);
  if (!config.isConfigured) {
    throw new Error(`Supabase admin database is not configured. Set ${config.missingEnv.join(", ")}.`);
  }

  const supabase = client || createSupabaseAdminClient(env);
  // A missing or blank status means "leave it alone"; it must never become draft on update.
  const status = updates.status === undefined || updates.status === null || String(updates.status).trim() === ""
    ? undefined
    : normalizeAdminProductStatus(updates.status);
  const collection = updates.collection === undefined
    ? undefined
    : normalizeAdminProductCollection(updates.collection || updates.category) || null;
  const category = updates.category === undefined && updates.collection === undefined
    ? undefined
    : normalizeAdminProductCategory({ category: updates.category, collection });
  const collectionName = updates.collectionName === undefined
    ? undefined
    : cleanOptionalText(updates.collectionName) || null;
  const isActive = updates.isActive !== undefined
    ? updates.isActive
    : status === undefined
      ? undefined
      : status === "active";
  const nextSku = updates.sku === undefined ? undefined : normalizeAdminProductSku(updates.sku);
  let nextSlug = updates.slug;

  // The slug is built from the SKU, so a changed SKU carries the slug with it
  // (unless the caller set a slug explicitly). Unchanged SKUs keep their slug.
  if (nextSku && !cleanOptionalText(nextSlug)) {
    const { data: current } = await supabase
      .from("products")
      .select("sku")
      .eq("id", productId)
      .maybeSingle();

    if (current && normalizeAdminProductSku(current.sku) !== nextSku) {
      nextSlug = nextSku.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }
  }

  const payload = {
    sku: nextSku,
    slug: nextSlug,
    name: updates.name,
    category,
    collection,
    collection_name: collectionName,
    description: updates.description === undefined ? undefined : cleanOptionalText(updates.description),
    ...buildProductSpecsPayload(updates),
    ...buildGemReportPayload(updates),
    base_price: updates.price === undefined ? undefined : parseMoneyAmount(updates.price),
    compare_at_price: updates.compareAtPrice === undefined ? undefined : parseMoneyAmount(updates.compareAtPrice),
    ready_to_ship: updates.readyToShip === undefined ? undefined : updates.readyToShip === true,
    ...buildReadyToShipDetailsPayload(updates),
    status,
    stock_quantity: updates.stockQty !== undefined ? Number(updates.stockQty) : undefined,
    reserved_quantity: updates.reservedQty !== undefined ? Number(updates.reservedQty) : undefined,
    ...toProductMediaPayload(updates)
  };

  const cleanedPayload = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );

  const { data, error } = await supabase.from("products")
    .update(cleanedPayload)
    .eq("id", productId)
    .select(ADMIN_CATALOGUE_SELECT)
    .single();

  if (error) {
    throw toProductWriteError(error, "Product could not be updated.", cleanedPayload.sku);
  }

  const styleFinder = updates.styleFinder === undefined
    ? await readStoredProductStyleFinder(supabase, productId)
    : await saveStoredProductStyleFinder(supabase, productId, updates.styleFinder);
  return normalizeProduct(data, styleFinder);
}

export async function deleteAdminProduct(productId, { env = process.env, client } = {}) {
  const config = getSupabaseAdminConfig(env);
  if (!config.isConfigured) {
    throw new Error(`Supabase admin database is not configured. Set ${config.missingEnv.join(", ")}.`);
  }

  if (!productId) {
    throw new Error("Product id is required.");
  }

  const supabase = client || createSupabaseAdminClient(env);

  const existingResult = await supabase
    .from("products")
    .select("id, sku, cover_image_url, hover_image_url, video_url, video_poster_url, product_images ( image_url )")
    .eq("id", productId)
    .limit(1)
    .maybeSingle();

  if (existingResult.error) {
    throw new Error(existingResult.error.message || "Product could not be looked up.");
  }

  if (!existingResult.data) {
    throw new Error("Product not found.");
  }

  const existing = existingResult.data;
  const mediaUrls = [
    existing.cover_image_url,
    existing.hover_image_url,
    existing.video_url,
    existing.video_poster_url,
    ...(Array.isArray(existing.product_images) ? existing.product_images.map((image) => image.image_url) : [])
  ].filter(Boolean);

  const imagesResult = await supabase
    .from("product_images")
    .delete()
    .eq("product_id", productId);

  if (imagesResult.error) {
    throw new Error(imagesResult.error.message || "Product images could not be deleted.");
  }

  const variantsResult = await supabase
    .from("product_variants")
    .delete()
    .eq("product_id", productId);

  if (variantsResult.error) {
    throw new Error(variantsResult.error.message || "Product variants could not be deleted.");
  }

  const productResult = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (productResult.error) {
    throw new Error(productResult.error.message || "Product could not be deleted.");
  }

  // Files go only once the rows are gone, so a failed delete never leaves a
  // product pointing at nothing. A file another product still shows stays.
  const cleanup = await removeDeletedProductMedia(supabase, {
    productId,
    sku: existing.sku,
    urls: mediaUrls
  });

  return { id: productId, deleted: true, filesRemoved: cleanup.removed, filesFailed: cleanup.failed.length };
}
