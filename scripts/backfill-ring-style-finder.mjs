import { readFile } from "node:fs/promises";
import { createSupabaseAdminClient, getSupabaseAdminConfig } from "../app/lib/maris-database/connection.js";
import { productStyleFinderSettingKey } from "../app/lib/maris-database/product-style-finder-store.js";

const TARGET = "qhwhkirazohcgrtaefoh";
const EXPECTED = 161;
const seeds = JSON.parse(await readFile(new URL("./ring-style-finder-backfill.json", import.meta.url), "utf8"));

function checked(result, operation) {
  if (result.error) throw new Error(operation + " failed (" + (result.error.code || "database request") + ").");
  return result.data;
}

async function readTargets(client, table, columns, key, values) {
  const rows = [];
  for (let offset = 0; offset < values.length; offset += 32) {
    let query = client.from(table).select(columns).in(key, values.slice(offset, offset + 32));
    if (table === "products") query = query.eq("status", "active");
    rows.push(...checked(await query, "Read backfill targets from " + table));
  }
  return rows;
}

function checkStoredAttributes(rows) {
  if (rows.some(({ value }) => !value || typeof value !== "object" || Array.isArray(value))) {
    throw new Error("An existing Ring Style Finder record is not an attributes object.");
  }
}

export async function applyRingStyleFinderBackfill(client) {
  if (seeds.length !== EXPECTED || new Set(seeds.map(([id]) => id)).size !== EXPECTED ||
    new Set(seeds.map(([, sku]) => sku)).size !== EXPECTED) {
    throw new Error("The backfill data does not contain exactly 161 unique products.");
  }

  const productRows = await readTargets(client, "products", "id, sku", "id", seeds.map(([id]) => id));
  const skuById = new Map(productRows.map(({ id, sku }) => [id, sku]));
  if (skuById.size !== EXPECTED || seeds.some(([id, sku]) => skuById.get(id) !== sku)) {
    throw new Error("The 161 active target products no longer match the reviewed snapshot.");
  }

  const records = seeds.map(([id, , value]) => ({ key: productStyleFinderSettingKey(id), value }));
  const keys = records.map(({ key }) => key);
  checkStoredAttributes(await readTargets(client, "settings", "key, value", "key", keys));
  const inserted = checked(await client.from("settings")
    .upsert(records, { onConflict: "key", ignoreDuplicates: true }).select("key"), "Save Finder attributes");

  const verified = await readTargets(client, "settings", "key, value", "key", keys);
  checkStoredAttributes(verified);
  if (new Set(verified.map(({ key }) => key)).size !== EXPECTED) {
    throw new Error("Direct database verification found fewer than 161 Finder records.");
  }
  return { verified: verified.length, newlySaved: inserted.length };
}

if (process.env.VERCEL_ENV === "production") {
  const config = getSupabaseAdminConfig();
  if (!config.isConfigured || config.projectRef !== TARGET || process.env.VERCEL !== "1") {
    throw new Error("The production backfill requires the expected Maris Supabase connection on Vercel.");
  }

  const result = await applyRingStyleFinderBackfill(createSupabaseAdminClient());
  console.log("Ring Style Finder Supabase verification: " + result.verified +
    " products, " + result.newlySaved + " newly saved.");
}
