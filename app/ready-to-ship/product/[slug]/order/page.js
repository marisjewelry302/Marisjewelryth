import ReadyToShipOrderPage from "../../../ready-to-ship-order-page";

export const metadata = { title: "Place an order | Maris Jewelry", robots: { index: false, follow: false } };

export default function Page(props) {
  return <ReadyToShipOrderPage {...props} locale="en" />;
}
