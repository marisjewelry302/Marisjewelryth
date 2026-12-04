import ContactPageView from "../components/ContactPageView";
import { getRingCustomizationType } from "../lib/ring-customization";
import { buildPageMetadata } from "../lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact Us | Maris Jewelry",
  description: "Contact Maris Jewelry for catalogue questions, custom design, OEM service, wholesale support, or private consultation.",
  path: "/contact-us"
});

export default async function ContactUsPage({ searchParams }) {
  const { service, brief, ring } = await searchParams;
  // The Ring Style Finder sends its summary as `brief`; it only pre-fills the
  // notes box, which the shopper can still edit before sending.
  const defaultMessage = typeof brief === "string" ? brief.slice(0, 1500) : undefined;
  return <ContactPageView defaultService={typeof service === "string" ? service : undefined} defaultMessage={defaultMessage} ringType={getRingCustomizationType(service, defaultMessage, ring)} />;
}
