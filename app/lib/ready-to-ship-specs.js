const caratInput = { type: "number", min: 0.0001, max: 99999.9999, step: 0.0001 };

export const READY_TO_SHIP_SPEC_FIELDS = [
  { name: "readyToShipSetting", column: "ready_to_ship_setting", label: "setting", input: { type: "text", maxLength: 140 } },
  { name: "readyToShipRingSize", column: "ready_to_ship_ring_size", label: "ringSize", input: { type: "text", maxLength: 60 } },
  { name: "readyToShipResizable", column: "ready_to_ship_resizable", label: "resizing" },
  { name: "readyToShipDiamondCount", column: "ready_to_ship_diamond_count", label: "diamondCount", input: { type: "number", min: 0, max: 9999, step: 1 } },
  { name: "readyToShipTotalDiamondCarat", column: "ready_to_ship_total_diamond_carat", label: "totalCarat", input: caratInput },
  { name: "readyToShipCenterDiamondCarat", column: "ready_to_ship_center_diamond_carat", label: "centerCarat", input: caratInput }
];

export function parseReadyToShipSpec({ name, input }, value) {
  const trimmed = typeof value === "string" ? value.trim() : value;
  if (trimmed === null || trimmed === "") return null;

  if (!input) {
    if (trimmed === true || trimmed === "true") return true;
    if (trimmed === false || trimmed === "false") return false;
  } else if (input.type === "text") {
    if (typeof trimmed === "string" && trimmed.length <= input.maxLength) return trimmed;
  } else if (typeof trimmed === "number" || typeof trimmed === "string") {
    const number = Number(trimmed);
    const precision = input.step === 1 ? 0 : 4;
    if (Number.isFinite(number) && number >= input.min && number <= input.max && Number(number.toFixed(precision)) === number) {
      return number;
    }
  }

  throw Object.assign(new Error(`Invalid Ready to Ship specification: ${name}.`), { status: 400 });
}

export function getReadyToShipSpecRows(specs, labels, locale) {
  const number = new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-US", { maximumFractionDigits: 4 });

  return READY_TO_SHIP_SPEC_FIELDS.flatMap(({ name, label, input }) => {
    const value = specs?.[name];
    if (value == null || value === "") return [];
    if (!input) return [[labels[label], value ? labels.resizingYes : labels.resizingNo]];
    if (input.type === "text") return [[labels[label], value]];
    const unit = label === "diamondCount" ? labels.piecesUnit : labels.caratUnit;
    return [[labels[label], `${number.format(value)} ${unit}`]];
  });
}
