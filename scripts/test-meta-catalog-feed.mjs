import assert from "node:assert/strict";

const { buildMetaCatalogItems, buildMetaCatalogXml, toMetaCatalogItem } = await import("../app/lib/meta-catalog.js");

const ring = {
  sku: "SR0050ER",
  slug: "sr-0050",
  collection: "engagement-ring",
  category: "Rings",
  description: "General listing text for all metals",
  readyToShipDescription: "Oval solitaire <b>&</b> pavé band",
  basePrice: 45900,
  readyToShipPriceThb: 39900,
  availableQuantity: 1,
  primaryImageUrl: "https://media.marisjewelry.com/sr-0050/white-front.webp",
  coverImageUrl: "https://media.marisjewelry.com/sr-0050/white-front.webp",
  images: [
    { imageUrl: "https://media.marisjewelry.com/sr-0050/white-front.webp" },
    { imageUrl: "https://media.marisjewelry.com/sr-0050/white-side.webp" },
    { imageUrl: "/assets/images/local-only.webp" }
  ]
};

const item = toMetaCatalogItem(ring);
assert.equal(item.id, "SR 0050 ER", "The id is the formatted product code");
assert.equal(item.title, "Diamond Ring SR 0050 ER");
assert.equal(item.price, "39900.00 THB");
assert.equal(item.availability, "in stock");
assert.equal(item.condition, "new");
assert.equal(item.link, "https://marisjewelry.com/th/ready-to-ship/product/sr0050er");
assert.equal(item.imageLink, "https://media.marisjewelry.com/sr-0050/white-front.webp");
assert.deepEqual(item.additionalImageLinks, [
  "https://media.marisjewelry.com/sr-0050/white-side.webp",
  "https://marisjewelry.com/assets/images/local-only.webp"
], "Images are absolute and not repeated");
assert.equal(item.brand, "Maris Jewelry");
assert.equal(item.googleProductCategory, "Apparel & Accessories > Jewelry > Rings");
assert.equal(item.productType, "Engagement Rings");

// Pieces without a Ready to Ship Thai price, a photo or stock are left out rather than
// listed with invented data. The regular base price is never used as a sale price.
assert.equal(toMetaCatalogItem({ ...ring, readyToShipPriceThb: null }), null, "No base-price fallback");
assert.equal(toMetaCatalogItem({ ...ring, readyToShipPriceThb: null, basePrice: 45900 }), null);
assert.equal(toMetaCatalogItem({ ...ring, readyToShipPriceThb: 0 }), null);
assert.equal(toMetaCatalogItem({ ...ring, readyToShipPriceThb: -1 }), null);
assert.equal(toMetaCatalogItem({ ...ring, availableQuantity: 0 }), null);
assert.equal(toMetaCatalogItem({ ...ring, availableQuantity: undefined }), null);
assert.equal(toMetaCatalogItem({ ...ring, primaryImageUrl: "", coverImageUrl: "", images: [] }), null);
assert.equal(toMetaCatalogItem({ ...ring, sku: "" }), null);

// A blank description gets a truthful fallback instead of "-".
const fallback = toMetaCatalogItem({ ...ring, readyToShipDescription: "-" });
assert.match(fallback.description, /^Diamond Ring SR 0050 ER from Engagement Rings, available from Maris Jewelry/);
assert.match(
  toMetaCatalogItem({ ...ring, readyToShipDescription: "14K, 2.30 g", readyToShipExcludesCenterStone: true }).description,
  /^14K, 2.30 g The starting price excludes the center diamond\./
);

// Images must be absolute HTTPS. Plain HTTP and malformed URLs are dropped; a relative
// path is resolved against the public HTTPS site. The cover leads when present.
const httpsOnly = toMetaCatalogItem({
  ...ring,
  coverImageUrl: "http://media.marisjewelry.com/sr-0050/cover.webp",
  primaryImageUrl: "",
  images: [
    { imageUrl: "http://media.marisjewelry.com/sr-0050/plain-http.webp" },
    { imageUrl: "https://media.marisjewelry.com/sr-0050/ok.webp" },
    { imageUrl: "https://[bad" }
  ]
});
assert.equal(httpsOnly.imageLink, "https://media.marisjewelry.com/sr-0050/ok.webp");
assert.deepEqual(httpsOnly.additionalImageLinks, [], "Only the HTTPS image survives");

const coverLeads = toMetaCatalogItem({
  ...ring,
  coverImageUrl: "https://media.marisjewelry.com/sr-0050/cover.webp",
  primaryImageUrl: "https://media.marisjewelry.com/sr-0050/white-front.webp",
  images: [{ imageUrl: "https://media.marisjewelry.com/sr-0050/white-front.webp" }]
});
assert.equal(coverLeads.imageLink, "https://media.marisjewelry.com/sr-0050/cover.webp", "Cover is the main image");

// Description uses only the Ready to Ship text; the general description is never shown.
assert.match(
  toMetaCatalogItem({ ...ring, readyToShipDescription: "", description: "Other-metal listing text" }).description,
  /^Diamond Ring SR 0050 ER from Engagement Rings, available from Maris Jewelry/
);

// Earrings map to their own Google category.
assert.equal(
  toMetaCatalogItem({ ...ring, sku: "SE 0012", collection: "earrings" }).googleProductCategory,
  "Apparel & Accessories > Jewelry > Earrings"
);

// Duplicate codes keep only the first row.
assert.equal(buildMetaCatalogItems([ring, { ...ring, sku: "SR 0050 ER" }]).length, 1);

const xml = buildMetaCatalogXml([ring, { ...ring, sku: "SR 0051 ER", readyToShipPriceThb: null, basePrice: null }]);
assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
assert.ok(xml.includes('xmlns:g="http://base.google.com/ns/1.0"'));
assert.equal((xml.match(/<item>/g) || []).length, 1, "Only the priced piece is listed");
assert.ok(xml.includes("<g:description>Oval solitaire &lt;b&gt;&amp;&lt;/b&gt; pavé band</g:description>"), "Text is XML-escaped");
assert.ok(!/<b>/.test(xml), "No raw markup leaks into the feed");

const empty = buildMetaCatalogXml([]);
assert.ok(empty.includes("<channel>") && !empty.includes("<item>"));

console.log("PASS: Meta catalog feed items, filtering, escaping and XML shape.");
