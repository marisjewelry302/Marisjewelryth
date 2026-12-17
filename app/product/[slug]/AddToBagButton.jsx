"use client";

import { useState, useEffect } from "react";
import { useCustomerSession } from "../../hooks/useCustomerSession";
import { useShopLocale } from "../../hooks/useShopLocale";
import { createBagItem, createReadyToShipBagItem, getBagIdForProduct, readBag, updateBag } from "../../lib/bag-store";
import { fill } from "../../lib/i18n";
import { formatPublicProductCode } from "../../lib/product-display";
import { getReadyToShipPrice } from "../../lib/ready-to-ship-pricing";
import { trackEvent } from "../../lib/track";

export default function AddToBagButton({ product, collectionLabel, readyToShip = false }) {
  const { locale, t } = useShopLocale();
  const copy = t.product;
  const { customer } = useCustomerSession();
  const productId = getBagIdForProduct(product);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    setIsAdded(readBag().some((item) => item.id === productId));
  }, [productId]);

  async function toggleBag() {
    // Reads the bag again inside the update, so a signed-in customer's saved bag
    // is merged in first and the toggle applies to the real current state.
    const createItem = readyToShip ? createReadyToShipBagItem : createBagItem;
    const next = await updateBag((bag) => (
      bag.some((item) => item.id === productId)
        ? bag.filter((item) => item.id !== productId)
        : [createItem(product, collectionLabel), ...bag]
    ), { customerId: customer?.id || "" });

    const added = next.some((item) => item.id === productId);
    setIsAdded(added);

    if (readyToShip && added) {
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
