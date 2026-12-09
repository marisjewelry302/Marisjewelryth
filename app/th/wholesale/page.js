import WholesaleClient from "../../wholesale/WholesaleClient";
import { buildPageMetadata } from "../../lib/seo";

export const metadata = buildPageMetadata({
  title: "ขายส่ง | Maris Jewelry",
  description: "เครื่องประดับขายส่งจาก Maris Jewelry สำหรับร้านค้าและแบรนด์ ติดต่อเราเพื่อสอบถามรายละเอียด แล้วสมัครบัญชีขายส่งเพื่อดูราคาสำหรับคู่ค้าและส่งใบสั่งซื้อ",
  path: "/wholesale",
  locale: "th"
});

export default function WholesaleThaiPage() {
  return <WholesaleClient />;
}
