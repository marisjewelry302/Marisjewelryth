"use client";

import { createContext, useContext, useState } from "react";
import { useShopLocale } from "../../hooks/useShopLocale";
import { localizeCatalogueValue } from "../../lib/product-display";

// The metal switch sits in the details column and the gallery it drives sits
// in the image column, so the choice lives in a provider wrapping both.
const ProductMetalContext = createContext({ selectedKey: "", setSelectedKey: () => {} });

export function ProductMetalProvider({ initialKey = "", children }) {
  const [selectedKey, setSelectedKey] = useState(initialKey);

  return (
    <ProductMetalContext.Provider value={{ selectedKey, setSelectedKey }}>
      {children}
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
export function ProductContactLink({ productCode, hasMetalChoice, readyToShip = false, className, children }) {
  const { selectedKey } = useProductMetal();
  const { href } = useShopLocale();
  const params = new URLSearchParams();
  if (hasMetalChoice && selectedKey) params.set("metal", selectedKey);
  if (readyToShip) params.set("source", "ready-to-ship");
  const query = params.size ? `?${params}` : "";

  return (
    <a className={className} href={href(`/contact-order/${encodeURIComponent(productCode)}${query}`)}>
      {children}
    </a>
  );
}
