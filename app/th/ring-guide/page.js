import { notFound } from "next/navigation";
import { RING_GUIDE_ENABLED } from "../../lib/ring-guide-flag";
import "../../../assets/css/category.css";
import RingGuide from "../../ring-guide/RingGuide";
import "../../../assets/css/ring-guide.css";
import { buildPageMetadata } from "../../lib/seo";
import { loadRingGuideProducts } from "../../ring-guide/load-ring-guide-products";
import { RING_GUIDE_TEXT } from "../../lib/ring-guide";

export const metadata = buildPageMetadata({
  title: RING_GUIDE_TEXT.th.metaTitle,
  description: RING_GUIDE_TEXT.th.metaDescription,
  path: "/ring-guide",
  locale: "th"
});

// The suggested pieces follow the catalogue, refreshed like the category pages.
export const revalidate = 60;

export default async function RingGuideThaiPage() {
  if (!RING_GUIDE_ENABLED) notFound();
  const products = await loadRingGuideProducts();
  return <RingGuide locale="th" products={products} />;
}
