"use client";

import { useEffect, useState } from "react";
import { getBagIdForProduct, readBag } from "../lib/bag-store";
import { RING_SIZE_TABLE } from "../lib/ring-size";
import AddToBagButton from "../product/[slug]/AddToBagButton";
import styles from "./ready-product-specs.module.css";

export default function ReadyToShipActions({ product, collectionLabel, quotePath, selectRingSize, sizeLabel, quoteLabel }) {
  const [size, setSize] = useState("");
  const productId = getBagIdForProduct(product);

  useEffect(() => {
    if (selectRingSize) {
      setSize(readBag().find((item) => item.id === productId)?.requestedRingSize || "");
    }
  }, [productId, selectRingSize]);

  const quoteHref = selectRingSize && size ? `${quotePath}&size=${encodeURIComponent(size)}` : quotePath;

  return (
    <div className={styles.purchase}>
      {selectRingSize && (
        <label className={styles.ringSize}>
          <span className="sr-only">{sizeLabel}</span>
          <select value={size} onChange={(event) => setSize(event.target.value)}>
            <option value="">{sizeLabel}</option>
            {RING_SIZE_TABLE.map(([us]) => <option key={us} value={us}>US {us}</option>)}
          </select>
        </label>
      )}
      <div className="product-actions">
        <a className="product-action is-primary is-contact" href={quoteHref}>{quoteLabel}</a>
        <AddToBagButton
          product={product}
          collectionLabel={collectionLabel}
          readyToShip
          requestedRingSize={selectRingSize ? size : undefined}
        />
      </div>
    </div>
  );
}
