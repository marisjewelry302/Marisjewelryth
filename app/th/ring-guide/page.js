import RingGuide from "../../ring-guide/RingGuide";
import "../../../assets/css/ring-guide.css";
import { buildPageMetadata } from "../../lib/seo";
import { RING_GUIDE_TEXT } from "../../lib/ring-guide";

export const metadata = buildPageMetadata({
  title: RING_GUIDE_TEXT.th.metaTitle,
  description: RING_GUIDE_TEXT.th.metaDescription,
  path: "/ring-guide",
  locale: "th"
});

export default function RingGuideThaiPage() {
  return <RingGuide locale="th" />;
}
