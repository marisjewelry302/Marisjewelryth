"use client";

import { useState, useEffect } from "react";
import { useCustomerSession } from "../../hooks/useCustomerSession";
import { useShopLocale } from "../../hooks/useShopLocale";
import { createBagItem, createReadyToShipBagItem, getBagIdForProduct, readBag, updateBag } from "../../lib/bag-store";
import { fill } from "../../lib/i18n";
import { formatPublicProductCode } from "../../lib/product-display";
import { getReadyToShipPrice } from "../../lib/ready-to-ship-pricing";
import { trackEvent } from "../../lib/track";

export default function AddToBagButton({ product, collectionLabel, readyToShip = false, requestedRingSize }) {
  const { locale, t } = useShopLocale();
  const copy = t.product;
  const { customer } = useCustomerSession();
  const productId = getBagIdForProduct(product);
  const [bagItem, setBagItem] = useState(null);
  const matchesSize = (item) => requestedRingSize === undefined || (item.requestedRingSize || "") === requestedRingSize;
  const isAdded = Boolean(bagItem && matchesSize(bagItem));

  useEffect(() => {
    setBagItem(readBag().find((item) => item.id === productId) || null);
  }, [productId]);

  async function toggleBag() {
    // Reads the bag again inside the update, so a signed-in customer's saved bag
    // is merged in first and the toggle applies to the real current state.
    const createItem = readyToShip ? createReadyToShipBagItem : createBagItem;
    let isNewItem = false;
    const next = await updateBag((bag) => {
      const existing = bag.find((item) => item.id === productId);
      if (existing && matchesSize(existing)) return bag.filter((item) => item.id !== productId);

      const item = createItem(product, collectionLabel, requestedRingSize);
      if (existing) {
        return bag.map((entry) => entry === existing ? { ...item, quantity: entry.quantity } : entry);
      }

      isNewItem = true;
      return [item, ...bag];
    }, { customerId: customer?.id || "" });

    const added = next.find((item) => item.id === productId);
    setBagItem(added || null);

    if (readyToShip && isNewItem && added) {
      trackEvent("add_to_cart", {
        item_id: formatPublicProductCode(product.sku),
        price: getReadyToShipPrice(product, locale)
      });
    }
  }

  return (
    <button
      type="button"
      className={`product-action${isAdded ? " is-added" : ""}`}
      onClick={toggleBag}
      aria-label={isAdded ? fill(copy.removeLabel, { code: product.sku }) : fill(copy.addLabel, { code: product.sku })}
    >
      {isAdded ? copy.addedToBag : copy.addToBag}
    </button>
  );
}
