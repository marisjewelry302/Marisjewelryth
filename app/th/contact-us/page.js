import ContactPageView from "../../components/ContactPageView";
import { getRingCustomizationType } from "../../lib/ring-customization";
import { buildPageMetadata } from "../../lib/seo";

export const metadata = buildPageMetadata({
  title: "ติดต่อเรา | Maris Jewelry",
  description: "ติดต่อ Maris Jewelry เรื่องคำถามเกี่ยวกับแคตตาล็อก งานออกแบบตามสั่ง บริการ OEM การขายส่ง หรือขอคำปรึกษาส่วนตัว",
  path: "/contact-us",
  locale: "th"
});

export default async function ContactUsThaiPage({ searchParams }) {
  const { service, brief, ring } = await searchParams;
  // The Ring Style Finder sends its summary as `brief`; it only pre-fills the
  // notes box, which the shopper can still edit before sending.
  const defaultMessage = typeof brief === "string" ? brief.slice(0, 1500) : undefined;
  return <ContactPageView locale="th" defaultService={typeof service === "string" ? service : undefined} defaultMessage={defaultMessage} ringType={getRingCustomizationType(service, defaultMessage, ring)} />;
}
