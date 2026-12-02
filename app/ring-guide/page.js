import { notFound } from "next/navigation";
import { RING_GUIDE_ENABLED } from "../lib/ring-guide-flag";
import "../../assets/css/category.css";
import RingGuide from "./RingGuide";
import "../../assets/css/ring-guide.css";
import { buildPageMetadata } from "../lib/seo";
import { loadRingGuideProducts } from "./load-ring-guide-products";
import { RING_GUIDE_TEXT } from "../lib/ring-guide";

export const metadata = buildPageMetadata({
  title: RING_GUIDE_TEXT.en.metaTitle,
  description: RING_GUIDE_TEXT.en.metaDescription,
  path: "/ring-guide"
});

// The suggested pieces follow the catalogue, refreshed like the category pages.
export const revalidate = 60;

export default async function RingGuidePage() {
  if (!RING_GUIDE_ENABLED) notFound();
  const products = await loadRingGuideProducts();
  return <RingGuide locale="en" products={products} />;
}
