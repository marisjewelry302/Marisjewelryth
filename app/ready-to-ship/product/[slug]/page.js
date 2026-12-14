import ReadyToShipProductView, { buildReadyToShipProductMetadata } from "../../ready-to-ship-product-page";

export const revalidate = 60;

export function generateMetadata({ params }) {
  return buildReadyToShipProductMetadata(params, "en");
}

export default function ReadyToShipProductPage({ params }) {
  return <ReadyToShipProductView params={params} locale="en" />;
}
