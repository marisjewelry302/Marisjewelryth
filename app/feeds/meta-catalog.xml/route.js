import { readPublicCatalogueProducts } from "../../lib/maris-database.js";
import { buildMetaCatalogXml } from "../../lib/meta-catalog.js";

export const runtime = "nodejs";
// Commerce Manager fetches the feed at most a few times a day; an hour keeps it
// in step with admin edits without querying the database on every fetch.
export const revalidate = 3600;

// When the catalogue cannot be read, answer with an error instead of an empty
// feed: Meta keeps the last good catalogue after a failed fetch, whereas an
// empty feed would remove every product tag from Instagram.
function unavailable() {
  return new Response("Catalogue temporarily unavailable.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "3600" }
  });
}

export async function GET() {
  let catalogue;

  try {
    catalogue = await readPublicCatalogueProducts();
  } catch {
    return unavailable();
  }

  if (catalogue.status === "unavailable") {
    return unavailable();
  }

  return new Response(buildMetaCatalogXml(catalogue.products), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400"
    }
  });
}
