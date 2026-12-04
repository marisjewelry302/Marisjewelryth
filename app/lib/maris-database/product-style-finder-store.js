import { normalizeProductStyleFinder } from "../product-style-finder.js";

export const STYLE_FINDER_SETTING_PREFIX = "ring-style-finder:";

export function productStyleFinderSettingKey(productId) {
  return STYLE_FINDER_SETTING_PREFIX + productId;
}

export async function readStoredProductStyleFinder(client, productId) {
  const { data, error } = await client.from("settings")
    .select("value")
    .eq("key", productStyleFinderSettingKey(productId))
    .maybeSingle();
  if (error) throw new Error(error.message || "Ring Style Finder attributes could not be loaded.");
  return data?.value;
}

export async function saveStoredProductStyleFinder(client, productId, attributes) {
  const value = normalizeProductStyleFinder(attributes);
  const { error } = await client.from("settings").upsert({
    key: productStyleFinderSettingKey(productId),
    value,
    updated_at: new Date().toISOString()
  }, { onConflict: "key" });
  if (error) throw new Error(error.message || "Ring Style Finder attributes could not be saved.");
  return value;
}
