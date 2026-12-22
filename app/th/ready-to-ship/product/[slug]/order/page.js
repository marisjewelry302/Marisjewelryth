import ReadyToShipOrderPage from "../../../../../ready-to-ship/ready-to-ship-order-page";

export const metadata = { title: "สั่งซื้อสินค้า | Maris Jewelry", robots: { index: false, follow: false } };

export default function Page(props) {
  return <ReadyToShipOrderPage {...props} locale="th" />;
}
