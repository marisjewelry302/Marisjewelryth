import { normalizeCollection } from "./collections.js";
import { getMeaningfulText, getPublicProductSlug } from "./product-display.js";
import { getRingGuideAttributeOptions } from "./ring-guide.js";
import { RING_GUIDE_PRODUCT_TAGS } from "./ring-guide-products.js";

const extraShapes = {
  radiant: ["Radiant", "ทรงเรเดียนต์"],
  baguette: ["Baguette", "ทรงบาแก็ต"],
  asscher: ["Asscher", "ทรงแอสเชอร์"],
  trillion: ["Trillion", "ทรงสามเหลี่ยม"],
  cabochon: ["Cabochon", "ทรงหลังเบี้ย"]
};

const forms = {
  stud: ["Stud", "ต่างหูติดหู"], hoop: ["Hoop", "ต่างหูห่วง"], huggie: ["Huggie", "ต่างหูห่วงเล็ก"],
  drop: ["Drop", "ต่างหูแบบห้อย"], dangle: ["Dangle", "ต่างหูแบบแกว่ง"],
  pendant: ["Pendant", "จี้"], chain: ["Chain necklace", "สร้อยคอ"], locket: ["Locket", "ล็อกเก็ต"],
  station: ["Station necklace", "สร้อยประดับเป็นช่วง"], choker: ["Choker", "โชกเกอร์"],
  tennis: ["Tennis bracelet", "สร้อยข้อมือเทนนิส"], bangle: ["Bangle", "กำไลวงแข็ง"],
  cuff: ["Cuff", "กำไลปลายเปิด"], link: ["Link bracelet", "สร้อยข้อมือข้อ"], charm: ["Charm bracelet", "สร้อยข้อมือชาร์ม"]
};

// Initial classifications from the public gallery images for the current
// earrings and pendants. Saved admin data takes precedence.
const JEWELLERY_PHOTO_ATTRIBUTES = {
  SE0022: { form: "stud", style: "solitaire", centerShape: "round", prong: "bezel" },
  SE0030: { form: "stud", style: "cluster", outlineShape: "round" },
  SE0044: { form: "stud", style: "cluster", outlineShape: "square" },
  SE0047: { form: "stud", style: "cluster", outlineShape: "heart" },
  SE0054: { form: "stud", style: "cluster", outlineShape: "pear" },
  SE0059: { form: "stud", style: "halo", centerShape: "round", outlineShape: "square" },
  SP0003: { form: "pendant", style: "cluster", outlineShape: "oval" },
  SP0029: { form: "pendant", style: "cluster", outlineShape: "round" },
  SP0043: { form: "pendant", style: "cluster", outlineShape: "square" },
  SP0046: { form: "pendant", style: "cluster", outlineShape: "heart" },
  SP0056: { form: "pendant", style: "cluster", outlineShape: "pear" },
  SP0117: { form: "pendant", style: "solitaire", centerShape: "round", prong: "bezel" }
};

const shape = getRingGuideAttributeOptions("shape");
const shapeExtras = Object.entries(extraShapes).map(([id, [en, th]]) => ({ id, label: { en, th } }));
const shapes = [...shape, ...shapeExtras];
const fields = [
  { key: "style", options: [...getRingGuideAttributeOptions("style"), {
    id: "two-stone", label: { en: "Two stone / Toi et Moi", th: "สองเม็ด (Toi et Moi)" }
  }] },
  { key: "form", options: Object.entries(forms).map(([id, [en, th]]) => ({ id, label: { en, th } })) },
  { key: "centerShape", options: shapes },
  { key: "outlineShape", options: [...shapes, { id: "square", label: { en: "Square", th: "ทรงสี่เหลี่ยมจัตุรัส" } }] },
  { key: "bandShape", options: shapes },
  { key: "accentShapes", options: shapes, multiple: true },
  { key: "prong", options: getRingGuideAttributeOptions("prong") },
  { key: "shank", options: getRingGuideAttributeOptions("shank") },
  { key: "setting", options: getRingGuideAttributeOptions("setting") },
  { key: "coverage", options: getRingGuideAttributeOptions("coverage") },
  { key: "metals", options: getRingGuideAttributeOptions("metal"), multiple: true }
];
const shapePattern = new RegExp("\\b(" + shapes.map(({ id }) => id).join("|") + ")\\b", "gi");
const ringCollections = new Set(["engagement-ring", "wedding-bands", "mens-wedding-bands", "rings", "wedding-set"]);
const bandCollections = new Set(["wedding-bands", "mens-wedding-bands"]);

export function getProductStyleFinderFields(lang) {
  return fields.map(({ key, options, multiple }) => ({
    key, multiple, options: options.map(({ id, label }) => [id, label[lang] || label.en])
  }));
}

export function normalizeProductStyleFinder(value) {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const result = {};

  for (const { key, options, multiple } of fields) {
    const allowed = new Set(options.map(({ id }) => id));
    const entry = input[key];
    if (multiple && Array.isArray(entry)) {
      const picks = [...new Set(entry.filter((item) => allowed.has(item)))];
      if (picks.length) result[key] = picks;
    } else if (!multiple && allowed.has(entry)) {
      result[key] = entry;
    }
  }
  if (input.reviewed === true) result.reviewed = true;
  if (typeof input.keywords === "string" && input.keywords.trim()) {
    result.keywords = input.keywords.trim().slice(0, 240);
  }
  const carat = typeof input.centerCarat === "number" || typeof input.centerCarat === "string"
    ? String(input.centerCarat).trim() : "";
  if (/^\d+(?:\.\d{1,4})?$/.test(carat) && Number(carat) > 0 && Number(carat) <= 1000) {
    result.centerCarat = Number(carat);
  }
  return result;
}

function readShapeTokens(value) {
  return [...new Set(getMeaningfulText(value).toLowerCase().match(shapePattern) || [])];
}

function inferJewelleryForm(name, collection) {
  const candidates = collection === "earrings" ? ["stud", "hoop", "huggie", "drop", "dangle"]
    : collection === "bracelets" ? ["tennis", "bangle", "cuff", "link", "charm"]
      : collection === "necklaces-pendants" ? ["pendant", "locket", "station", "choker", "chain"] : [];
  return candidates.find((form) => new RegExp("\\b" + form + "s?\\b", "i").test(name));
}

export function getProductStyleFinder(product, saved) {
  // Treat a saved object, including {}, as the admin's explicit choice. Empty
  // fields stay empty even when the old photo tags could supply a suggestion.
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    return normalizeProductStyleFinder(saved);
  }

  const collection = normalizeCollection(product.collection || product.category);
  const tags = RING_GUIDE_PRODUCT_TAGS[product.slug] || RING_GUIDE_PRODUCT_TAGS[getPublicProductSlug(product)];
  const { shape: photoShape, style, prong, shank, setting, coverage } = tags || {};
  const name = getMeaningfulText(product.name);
  const listed = getMeaningfulText(product.specs?.stoneShape);
  const explicitCenter = listed.match(/\bcent(?:er|re)\s*stone\s*[-:]\s*([a-z]+)/i)?.[1]?.toLowerCase();
  const listedShapes = readShapeTokens(listed);
  const namedOutline = name.match(/\b([a-z]+)\s+(?:shapes?\s+|shaped\s+)?illusion\b/i)?.[1]?.toLowerCase();
  const cluster = style === "cluster" || /\b(cluster|illusion)\b/i.test(name);
  const twoStone = /\b(twin pear|toi et moi|two[ -]+stone)\b/i.test(name);
  const band = bandCollections.has(collection) || (collection === "rings" && setting && !style && !prong);
  const ring = ringCollections.has(collection);
  const photoAttributes = JEWELLERY_PHOTO_ATTRIBUTES[String(product.sku || "").replace(/\s/g, "").toUpperCase()];
  if (!ring && photoAttributes) return normalizeProductStyleFinder(photoAttributes);
  const singleListedShape = listedShapes.length === 1 ? listedShapes[0] : undefined;

  // For clusters, a Finder shape is the visible outline. For bands, the same
  // initial tag refers to stones in the row. Only head styles imply a center.
  return normalizeProductStyleFinder({
    style: twoStone ? "two-stone" : cluster ? "cluster" : style,
    prong, shank, setting, coverage,
    form: inferJewelleryForm(name, collection),
    centerShape: explicitCenter || (ring && !band && !cluster && !twoStone ? singleListedShape || photoShape : undefined),
    outlineShape: cluster ? namedOutline || photoShape : undefined,
    bandShape: band ? singleListedShape || photoShape : undefined,
    accentShapes: explicitCenter ? listedShapes.filter((item) => item !== explicitCenter) : undefined
  });
}

export function getProductStyleFinderEvidence(product) {
  const tags = RING_GUIDE_PRODUCT_TAGS[product.slug] || RING_GUIDE_PRODUCT_TAGS[getPublicProductSlug(product)];
  const photoMetals = getRingGuideAttributeOptions("metal").filter(({ id }) => {
    const pattern = new RegExp("\\b" + id.replaceAll("-", "\\s*") + "\\b", "i");
    return product.images.some(({ altText }) => pattern.test(altText));
  }).map(({ id }) => id);

  return {
    listedShape: product.specs.stoneShape,
    sampleWeight: product.specs.caratWeight,
    photoShape: tags?.shape,
    photoMetals,
    reportShapes: [...new Set(product.gemReport?.stones.map(({ shape }) => shape).filter(Boolean) || [])]
  };
}
