"use client";

import { useEffect, useState } from "react";
import { calculateReadyToShipDiamondTotals, READY_TO_SHIP_SPEC_FIELDS } from "../../lib/ready-to-ship-specs";
import styles from "./ready-admin.module.css";

const centerStoneValues = { none: false, excluded: true, confirm: null };

export default function ReadyAdminForm({ productId, productName, detailsPath, initial, centerStoneOptions, labels }) {
  const [specValues, setSpecValues] = useState(initial);
  const totals = calculateReadyToShipDiamondTotals(specValues);
  const [interactive, setInteractive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sessionEnded, setSessionEnded] = useState(false);

  useEffect(() => setInteractive(true), []);

  function changeSpec(event) {
    const { name, value } = event.currentTarget;
    setSpecValues((current) => ({ ...current, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    if (saving) return;

    const form = new FormData(event.currentTarget);
    const changes = {};
    for (const [key, original] of Object.entries(initial)) {
      const value = String(form.get(key) ?? "").trim();
      if (value !== original.trim()) changes[key] = value;
    }

    if (!Object.keys(changes).length) {
      window.location.replace(detailsPath);
      return;
    }
    if ("readyToShip" in changes) changes.readyToShip = changes.readyToShip === "true";
    if ("readyToShipExcludesCenterStone" in changes) {
      changes.readyToShipExcludesCenterStone = centerStoneValues[changes.readyToShipExcludesCenterStone];
    }

    setSaving(true);
    setError("");
    setSessionEnded(false);
    try {
      const response = await fetch(`/api/admin/products?id=${encodeURIComponent(productId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
      });
      if (response.ok) {
        window.location.replace(`${detailsPath}?saved=1`);
        return;
      }
      if (response.status === 401) {
        setError(labels.sessionEnded);
        setSessionEnded(true);
      } else if (response.status === 400) {
        setError(labels.invalidSpecs);
      } else {
        setError(response.status === 403 ? labels.forbidden : labels.saveFailed);
      }
    } catch {
      setError(labels.saveFailed);
    }
    setSaving(false);
  }

  return (
    <form className={styles.editor} method="post" onSubmit={save}>
      <fieldset className={`admin-form ${styles.form}`} disabled={!interactive || saving}>
        <legend>{productName}</legend>
        <div>
          <label>
            {labels.visibility}
            <select name="readyToShip" defaultValue={initial.readyToShip} aria-describedby="ready-visibility-hint">
              <option value="true">{labels.yes}</option>
              <option value="false">{labels.no}</option>
            </select>
          </label>
          <p className={styles.hint} id="ready-visibility-hint">{labels.visibilityHint}</p>
        </div>
        <label>
          {labels.centerStone}
          <select
            name="readyToShipExcludesCenterStone"
            value={specValues.readyToShipExcludesCenterStone}
            onChange={changeSpec}
          >
            {centerStoneOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {[
          ["readyToShipPriceUsd", labels.priceUsd],
          ["readyToShipPriceThb", labels.priceThb]
        ].map(([name, label]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              inputMode="numeric"
              pattern="0*[1-9][0-9]*"
              maxLength={12}
              defaultValue={initial[name]}
              aria-describedby="ready-price-hint"
            />
          </label>
        ))}
        <p className={`${styles.hint} ${styles.fullWidth}`} id="ready-price-hint">{labels.priceHint}</p>
      </fieldset>

      <fieldset className={`admin-form ${styles.form}`} disabled={!interactive || saving} aria-describedby="ready-specs-hint">
        <legend>{labels.optionalSpecs}</legend>
        <p className={`${styles.hint} ${styles.fullWidth}`} id="ready-specs-hint">{labels.optionalSpecsHint}</p>
        {READY_TO_SHIP_SPEC_FIELDS.map(({ name, label, input, choices, unit }) => (
          <label key={name}>
            <span id={`${name}-label`}>
              {labels.specFields[label]}
              {unit === "caratUnit" ? ` (${labels.specFields.caratUnit})` : ""}
            </span>
            {input?.type === "number" ? (
              <input
                {...input}
                name={name}
                value={totals[name] ?? specValues[name]}
                readOnly={Object.hasOwn(totals, name)}
                onChange={changeSpec}
                aria-labelledby={`${name}-label`}
              />
            ) : input ? (
              <input {...input} name={name} defaultValue={initial[name]} aria-labelledby={`${name}-label`} />
            ) : (
              <select name={name} defaultValue={initial[name]} aria-labelledby={`${name}-label`}>
                <option value="">{labels.noSpec}</option>
                {choices ? choices.map((value) => (
                  <option key={value} value={value}>{labels.specFields.metalColors[value]}</option>
                )) : (
                  <>
                    <option value="true">{labels.specFields.resizingYes}</option>
                    <option value="false">{labels.specFields.resizingNo}</option>
                  </>
                )}
              </select>
            )}
          </label>
        ))}
        <label className={styles.fullWidth}>
          {labels.description}
          <textarea name="readyToShipDescription" defaultValue={initial.readyToShipDescription} />
        </label>
      </fieldset>

      <div className={styles.formFooter}>
        {error ? (
          <p className={styles.notice} role="alert">
            {error} {sessionEnded ? <a href="/admin/login" target="_blank" rel="noopener">{labels.signIn}</a> : null}
          </p>
        ) : null}
        <div className={styles.actions}>
          <button className={`admin-primary ${styles.button}`} type="submit" disabled={!interactive || saving}>
            {saving ? labels.saving : labels.save}
          </button>
          <a className={`admin-secondary ${styles.button}`} href={detailsPath}>{labels.cancel}</a>
        </div>
      </div>
    </form>
  );
}
