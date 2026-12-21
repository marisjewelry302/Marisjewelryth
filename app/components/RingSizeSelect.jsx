"use client";

import { RING_SIZE_TABLE } from "../lib/ring-size";

export default function RingSizeSelect({ size, setSize, label }) {
  return (
    <label className="product-ring-size">
      <span className="sr-only">{label}</span>
      <select value={size} onChange={(event) => setSize(event.target.value)}>
        <option value="">{label}</option>
        {RING_SIZE_TABLE.map(([us]) => <option key={us} value={us}>US {us}</option>)}
      </select>
    </label>
  );
}
