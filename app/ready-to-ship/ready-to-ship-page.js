import "../../assets/css/category.css";
import { notFound } from "next/navigation";
import ReadyToShipGrid from "./ReadyToShipGrid";
import ReadyToShipNav from "./ReadyToShipNav";
import JsonLd from "../components/JsonLd";
import { THAI_LOCALE } from "../lib/i18n";
import { readReadyToShipProducts } from "../lib/maris-database.js";
import { getReadyToShipCategory, getReadyToShipCategoryPath, getReadyToShipProductCategory } from "../lib/ready-to-ship-catalogue";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "../lib/seo";
import { uiText } from "../lib/ui-text";

export function buildReadyToShipMetadata(locale = "en", categoryKey) {
  const copy = uiText[locale === THAI_LOCALE ? "th" : "en"];
  const category = categoryKey ? getReadyToShipCategory(categoryKey) : null;
  if (categoryKey && !category) notFound();
  const collection = category ? copy.collections[category.collection] : null;

  return buildPageMetadata({
    title: collection
      ? `${collection.title} · ${copy.readyToShip.title} | Maris Jewelry`
      : `${copy.readyToShip.title} | Maris Jewelry`,
    description: collection ? `${collection.title} · ${copy.readyToShip.meta}` : copy.readyToShip.meta,
    path: getReadyToShipCategoryPath(category),
    locale
  });
}

// A database error and an empty shelf look the same as a product list, so the
// caller is told which one it was and the page can say so honestly.
async function getReadyToShipProducts() {
  try {
    const result = await readReadyToShipProducts();
    return { products: result.products, failed: result.status === "unavailable" };
  } catch (error) {
    return { products: [], failed: true };
  }
}

export default async function ReadyToShipPageView({ locale = "en", categoryKey }) {
  const copy = uiText[locale === THAI_LOCALE ? "th" : "en"];
  const category = categoryKey ? getReadyToShipCategory(categoryKey) : null;
  if (categoryKey && !category) notFound();
  const collection = category ? copy.collections[category.collection] : null;
  const { products, failed } = await getReadyToShipProducts();
  const visible = category
    ? products.filter((product) => getReadyToShipProductCategory(product)?.key === category.key)
    : products;
  const trail = [{ name: copy.readyToShip.title, path: getReadyToShipCategoryPath() }];
  if (collection) trail.push({ name: collection.title, path: getReadyToShipCategoryPath(category) });

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(trail, locale)} />
      <main id="main-content" className="category-page site-main">
        <section className="page-header">
          <h1>{collection ? `${collection.title} · ${copy.readyToShip.title}` : copy.readyToShip.title}</h1>
          <p className="category-lead">{copy.readyToShip.lead}</p>
        </section>

        <ReadyToShipNav locale={locale} category={category} />
        <ReadyToShipGrid products={visible} loadFailed={failed} categoryPage={Boolean(category)} />
      </main>
    </>
  );
}
