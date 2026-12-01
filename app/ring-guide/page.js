import RingGuide from "./RingGuide";
import "../../assets/css/ring-guide.css";
import { buildPageMetadata } from "../lib/seo";
import { RING_GUIDE_TEXT } from "../lib/ring-guide";

export const metadata = buildPageMetadata({
  title: RING_GUIDE_TEXT.en.metaTitle,
  description: RING_GUIDE_TEXT.en.metaDescription,
  path: "/ring-guide"
});

export default function RingGuidePage() {
  return <RingGuide locale="en" />;
}
