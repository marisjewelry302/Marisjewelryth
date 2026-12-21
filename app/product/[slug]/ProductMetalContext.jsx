"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useShopLocale } from "../../hooks/useShopLocale";
import { localizeCatalogueValue } from "../../lib/product-display";
import { getBagIdForProduct, readBag } from "../../lib/bag-store";
import RingSizeSelect from "../../components/RingSizeSelect";
import AddToBagButton from "./AddToBagButton";

// The metal switch sits in the details column and the gallery it drives sits
// in the image column, so the choice lives in a provider wrapping both.
const ProductMetalContext = createContext({ selectedKey: "", setSelectedKey: () => {} });

const ProductRingSizeContext = createContext({ size: undefined, setSize: () => {} });

export function ProductMetalProvider({ initialKey = "", product, selectRingSize = false, children }) {
  const [selectedKey, setSelectedKey] = useState(initialKey);
  const [size, setSize] = useState("");
  const productId = product ? getBagIdForProduct(product) : "";

  useEffect(() => {
    if (selectRingSize) setSize(readBag().find((item) => item.id === productId)?.requestedRingSize || "");
  }, [productId, selectRingSize]);

  return (
    <ProductMetalContext.Provider value={{ selectedKey, setSelectedKey }}>
      <ProductRingSizeContext.Provider value={{ size: selectRingSize ? size : undefined, setSize }}>
        {children}
      </ProductRingSizeContext.Provider>
    </ProductMetalContext.Provider>
  );
}

export function useProductMetal() {
  return useContext(ProductMetalContext);
}

export function ProductMetalSelector({ metals }) {
  const { t } = useShopLocale();
  const { selectedKey, setSelectedKey } = useProductMetal();

  if (!metals || metals.length < 2) {
    return null;
  }

  const labelFor = (metal) => localizeCatalogueValue(metal.label, "metal", t.catalogue.values);
  const selectedLabel = labelFor(metals.find((metal) => metal.key === selectedKey) || metals[0]);

  return (
    <fieldset className="product-metal-selector" data-product-metal-selector>
      <legend>
        {t.product.metal} <span>{selectedLabel}</span>
      </legend>
      <div className="product-metal-options">
        {metals.map((metal) => (
          <button
            key={metal.key}
            type="button"
            className={`product-metal-option is-${metal.key}`}
            aria-pressed={metal.key === selectedKey}
            onClick={() => setSelectedKey(metal.key)}
          >
            <span className="product-metal-swatch" aria-hidden="true" />
            {labelFor(metal)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Carries the metal being viewed to the order form, which shows that metal's
// photo and pre-selects it. A piece with one metal needs no parameter.
export function ProductRingSizeSelector() {
  const { size, setSize } = useContext(ProductRingSizeContext);
  const { t } = useShopLocale();
  return size === undefined ? null : <RingSizeSelect size={size} setSize={setSize} label={t.readyToShip.selectRingSize} />;
}

export function ProductBagAction(props) {
  const { size } = useContext(ProductRingSizeContext);
  return <AddToBagButton {...props} requestedRingSize={size} />;
}

export function ProductContactLink({ productCode, hasMetalChoice, readyToShip = false, className, children }) {
  const { selectedKey } = useProductMetal();
  const { href } = useShopLocale();
  const { size } = useContext(ProductRingSizeContext);
  const params = new URLSearchParams();
  if (size) params.set("size", size);
  if (hasMetalChoice && selectedKey) params.set("metal", selectedKey);
  if (readyToShip) params.set("source", "ready-to-ship");
  const query = params.size ? `?${params}` : "";

  return (
    <a className={className} href={href(`/contact-order/${encodeURIComponent(productCode)}${query}`)}>
      {children}
    </a>
  );
}
