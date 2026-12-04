import { readPublicCatalogueProducts } from "../lib/maris-database.js";
import { hasRingGuideProductAttributes } from "../lib/ring-guide.js";

// The rings the finder can suggest: active pieces that have tags, trimmed to
// what ProductCard reads so the page does not ship every gallery and report.
export async function loadRingGuideProducts() {
  try {
    const { products } = await readPublicCatalogueProducts();

    return products
      .filter((product) => hasRingGuideProductAttributes(product))
      .map((product) => ({
        id: product.id,
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        category: product.category,
        collection: product.collection,
        collectionName: product.collectionName,
        basePrice: product.basePrice,
        coverImageUrl: product.coverImageUrl,
        primaryImageUrl: product.primaryImageUrl,
        hoverImageUrl: product.hoverImageUrl,
        specs: product.specs,
        styleFinder: product.styleFinder,
        images: (product.images || []).map((image) => ({ altText: image?.altText }))
      }));
  } catch {
    // Without the catalogue the finder still works; it just suggests nothing.
    return [];
  }
}
