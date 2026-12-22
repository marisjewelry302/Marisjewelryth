export function getReadyToShipPrice(product, locale) {
  return locale === "th"
    ? product.readyToShipPriceThb ?? product.basePrice
    : product.readyToShipPriceUsd;
}

export function formatReadyToShipPrice(value, locale) {
  if (value == null || !Number.isFinite(Number(value))) {
    return locale === "th" ? "สอบถามราคา" : "Price on request";
  }

  const isThai = locale === "th";
  return new Intl.NumberFormat(isThai ? "th-TH" : "en-US", {
    style: "currency",
    currency: isThai ? "THB" : "USD",
    maximumFractionDigits: 0
  }).format(Number(value));
}

export function getReadyToShipCenterStoneNote(locale, { excludesCenterStone, confirmCenterStone } = {}) {
  if (confirmCenterStone) {
    return locale === "th"
      ? "ราคาตามชีตสินค้า โปรดยืนยันกับ Maris ว่าราคานี้รวมเม็ดกลางหรือไม่"
      : "Price from the inventory sheet. Please confirm with Maris whether it includes the center stone.";
  }

  return excludesCenterStone
    ? (locale === "th" ? "ราคานี้ไม่รวมเม็ดกลาง" : "Price excludes the center stone")
    : "";
}

export function getReadyToShipStartingPriceNote(locale) {
  return locale === "th"
    ? "ราคาเริ่มต้นไม่รวมเพชรยอด เลือกเพชรแล็บ (Lab-grown) หรือเพชรธรรมชาติ พร้อมระบุน้ำหนักกะรัตและไซส์แหวนได้ตอนขอใบเสนอราคา"
    : "The starting price excludes the center diamond. Choose a lab-grown or natural diamond, carat weight, and ring size when requesting a quote.";
}

export function canOrderReadyToShip(product, locale) {
  const price = getReadyToShipPrice(product, locale);
  return !product.readyToShipExcludesCenterStone && Number.isFinite(price) && price > 0;
}
