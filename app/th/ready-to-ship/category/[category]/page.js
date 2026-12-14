import ReadyToShipPageView, { buildReadyToShipMetadata } from "../../../../ready-to-ship/ready-to-ship-page";
import { READY_TO_SHIP_CATEGORIES } from "../../../../lib/ready-to-ship-catalogue";

export const revalidate = 60;

export function generateStaticParams() {
  return READY_TO_SHIP_CATEGORIES.map(({ key }) => ({ category: key }));
}

export async function generateMetadata({ params }) {
  return buildReadyToShipMetadata("th", (await params).category);
}

export default async function ReadyToShipCategoryPage({ params }) {
  return <ReadyToShipPageView locale="th" categoryKey={(await params).category} />;
}
