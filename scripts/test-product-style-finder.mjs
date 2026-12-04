import assert from "node:assert/strict";
import { createAdminProduct, updateAdminProduct } from "../app/lib/maris-database.js";
import { getProductStyleFinder, getProductStyleFinderFields } from "../app/lib/product-style-finder.js";
import { getRingGuideSteps, rankRingGuideProducts } from "../app/lib/ring-guide.js";

const cluster = {
  sku: "SR 0001 SG", slug: "sr-0001-sg", collection: "rings",
  name: "Diamond Cluster Oval Illusion Ring", specs: { stoneShape: "Round" }
};
assert.deepEqual(getProductStyleFinder(cluster), { style: "cluster", outlineShape: "oval", shank: "plain" });
assert.deepEqual(getProductStyleFinder(cluster, {}), {}, "Clearing the editor does not reapply a legacy suggestion");
const separateStones = getProductStyleFinder({
  sku: "SR 0092 ER", collection: "engagement-ring", specs: { stoneShape: "Center Stone - Marquise, Round" }
});
assert.equal(separateStones.centerShape, "marquise");
assert.deepEqual(separateStones.accentShapes, ["round"]);
const band = getProductStyleFinder({ slug: "sr-0107-wb", collection: "wedding-bands" });
assert.equal(band.bandShape, "marquise");
assert.equal(band.centerShape, undefined);
assert.equal(getProductStyleFinder({ name: "Sky Blue Topaz Pendant", collection: "necklaces-pendants" }).form, "pendant");
assert.equal(getProductStyleFinder({ name: "Stud Earrings", collection: "earrings" }).form, "stud");
assert.deepEqual(getProductStyleFinder({ sku: "SE 0047", collection: "earrings" }),
  { style: "cluster", form: "stud", outlineShape: "heart" });
assert.equal(getProductStyleFinder({ name: "Tennis Bracelet", collection: "bracelets" }).form, "tennis");

const fields = Object.fromEntries(getProductStyleFinderFields("en").map(({ key, options }) => [key, new Set(options.map(([id]) => id))]));
const keys = { shape: "centerShape", style: "style", prong: "prong", shank: "shank", setting: "setting", coverage: "coverage", metal: "metals" };
for (const type of ["solitaire", "band", "set"]) {
  for (const { id, options } of getRingGuideSteps({ type, shape: "marquise" })) {
    if (id === "type") continue;
    for (const option of options.filter((item) => item.id !== "unsure")) assert.ok(fields[keys[id]].has(option.id));
  }
}

const env = { SUPABASE_URL: "https://maris-test.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "fixture-service-role" };
const row = { id: "p1", sku: "SR 0107 WB", name: "Band", collection: "wedding-bands", updated_at: "2026-12-01T10:00:00Z" };
function productClient({ conflict = false } = {}) {
  const existingMetadata = { existingKey: { retain: true } };
  const filters = [];
  const response = (payload) => ({
    eq(key, value) {
      filters.push([key, value]);
      return this;
    },
    select(columns) {
      assert.match(columns, /style_finder:metadata->styleFinder/);
      return this;
    },
    single: async () => conflict
      ? { data: null, error: { code: "PGRST116" } }
      : { data: { ...row, style_finder: payload.metadata?.styleFinder }, error: null }
  });
  return {
    filters,
    existingMetadata,
    from(table) {
      assert.equal(table, "products");
      return {
        insert: response,
        update(payload) {
          assert.deepEqual(payload.metadata.existingKey, existingMetadata.existingKey);
          return response(payload);
        },
        select(columns) {
          assert.equal(columns, "metadata, updated_at");
          return { eq: () => ({ single: async () => ({ data: { metadata: existingMetadata, updated_at: row.updated_at } }) }) };
        }
      };
    }
  };
}

const created = await createAdminProduct({
  sku: row.sku, name: row.name, collection: row.collection,
  styleFinder: { bandShape: "round", setting: "channel", metals: ["white-gold", "unknown"], hidden: "ignore" }
}, { env, client: productClient() });
assert.deepEqual(created.styleFinder, { bandShape: "round", setting: "channel", metals: ["white-gold"] });

const updateClient = productClient();
const updated = await updateAdminProduct(row.id, { styleFinder: { bandShape: "oval", reviewed: true } }, { env, client: updateClient });
assert.deepEqual(updated.styleFinder, { bandShape: "oval", reviewed: true });
assert.deepEqual(updateClient.filters.at(-1), ["updated_at", row.updated_at]);
await assert.rejects(
  updateAdminProduct(row.id, { styleFinder: {} }, { env, client: productClient({ conflict: true }) }),
  { status: 409 }
);

const ranked = rankRingGuideProducts([
  { ...created, sku: "Other", styleFinder: { bandShape: "round" } }, updated
], { [updated.slug]: { shape: "round" } }, { type: "band", shape: "oval" });
assert.equal(ranked[0], updated, "The Finder ranks using the saved band shape");
assert.equal(rankRingGuideProducts([{ ...updated, styleFinder: {} }], { [updated.slug]: { shape: "oval" } }, { type: "band" }).length, 0);
console.log("Finder defaults, role separation, saved data, write conflict and ranking passed.");
