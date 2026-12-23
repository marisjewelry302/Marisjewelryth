"use client";

import { useEffect, useState } from "react";
import { getBagIdForProduct, readBag } from "../lib/bag-store";
import RingSizeSelect from "../components/RingSizeSelect";
import AddToBagButton from "../product/[slug]/AddToBagButton";
import styles from "./ready-product-specs.module.css";

export default function ReadyToShipActions({ product, collectionLabel, actionPath, selectRingSize, sizeLabel, actionLabel }) {
  const [size, setSize] = useState("");
  const productId = getBagIdForProduct(product);

  useEffect(() => {
    if (selectRingSize) {
      setSize(readBag().find((item) => item.id === productId)?.requestedRingSize || "");
    }
  }, [productId, selectRingSize]);

  const separator = actionPath.includes("?") ? "&" : "?";
  const actionHref = selectRingSize && size ? `${actionPath}${separator}size=${encodeURIComponent(size)}` : actionPath;

  return (
    <div className={styles.purchase}>
      {selectRingSize && (
        <RingSizeSelect size={size} setSize={setSize} label={sizeLabel} />
      )}
      <div className={styles.orderActions}>
        <a className={`product-action is-primary ${styles.orderButton}`} href={actionHref}>{actionLabel}</a>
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
