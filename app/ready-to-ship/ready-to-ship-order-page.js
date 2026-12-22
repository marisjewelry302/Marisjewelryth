import Image from "next/image";
import { notFound } from "next/navigation";
import "../../assets/css/custom-order.css";
import "../../assets/css/product.css";
import { localizePath } from "../lib/i18n";
import { readReadyToShipProductBySlug } from "../lib/maris-database";
import { getProductHeading, isRingProduct } from "../lib/product-display";
import { READY_TO_SHIP_PATH, getReadyToShipProductPath } from "../lib/ready-to-ship-catalogue";
import { formatReadyToShipPrice, getReadyToShipPrice, canOrderReadyToShip } from "../lib/ready-to-ship-pricing";
import { isValidUsSize } from "../lib/ring-size";
import { uiText } from "../lib/ui-text";
import ReadyToShipOrderForm from "./ReadyToShipOrderForm";
import styles from "./ready-to-ship-order.module.css";

export default async function ReadyToShipOrderPage({ params, searchParams, locale }) {
  const { slug } = await params;
  const { size } = await searchParams;
  const product = await readReadyToShipProductBySlug(slug);
  if (!product) notFound();

  const thai = locale === "th";
  const copy = uiText[locale];
  const heading = getProductHeading(product, locale, copy.bag.kinds, copy.catalogue.values);
  const path = getReadyToShipProductPath(product);
  const price = getReadyToShipPrice(product, locale);
  const productHref = localizePath(path, locale);
  const isRing = isRingProduct(product);

  return (
    <main id="main-content" className="custom-order-page">
      <div className={styles.layout}>
        <a className={styles.back} href={productHref}>{thai ? "กลับไปหน้าสินค้า" : "Back to product"}</a>
        <h1>{thai ? "สั่งซื้อสินค้า" : "Place an order"}</h1>
        <div className={styles.columns}>
          <aside className={styles.summary} aria-label={thai ? "สรุปรายการสั่งซื้อ" : "Order summary"}>
            {product.primaryImageUrl && (
              <Image src={product.primaryImageUrl} alt={heading.name} width={112} height={112} />
            )}
            <div>
              <p className={styles.code}>{heading.code}</p>
              <p lang={heading.language}>{heading.name}</p>
              <p>{formatReadyToShipPrice(price, locale)}</p>
            </div>
          </aside>
          <div className="custom-order-workspace">
            {canOrderReadyToShip(product, locale) ? (
              <ReadyToShipOrderForm
                slug={slug}
                price={price}
                locale={locale}
                isRing={isRing}
                initialSize={typeof size === "string" && isValidUsSize(size) ? String(Number(size)) : ""}
                confirmCenterStone={product.readyToShipConfirmCenterStone}
                shopHref={localizePath(READY_TO_SHIP_PATH, locale)}
              />
            ) : (
              <p>{thai ? "โปรดกลับไปหน้าสินค้าเพื่อติดต่อร้านเกี่ยวกับชิ้นนี้" : "Please return to the product page to contact us about this piece."}</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
