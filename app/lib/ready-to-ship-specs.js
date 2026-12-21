const caratInput = { type: "number", min: 0.0001, max: 99999.9999, step: 0.0001 };
const diamondCountInput = { type: "number", min: 0, max: 9999, step: 1 };
const metalColors = ["white-gold", "yellow-gold", "rose-gold", "platinum", "palladium", "silver"];

export const READY_TO_SHIP_SPEC_FIELDS = [
  { name: "readyToShipMetalColor", column: "ready_to_ship_metal_color", label: "metalColor", choices: metalColors, featured: true },
  { name: "readyToShipSideDiamondCount", group: "diamonds", column: "ready_to_ship_side_diamond_count", label: "sideDiamondCount", input: diamondCountInput, unit: "piecesUnit", featured: true },
  { name: "readyToShipSideDiamondDetails", group: "diamonds", column: "ready_to_ship_side_diamond_details", label: "sideDiamondDetails", input: { type: "text", maxLength: 300 }, featured: true },
  { name: "readyToShipSideDiamondCarat", group: "diamonds", column: "ready_to_ship_side_diamond_carat", label: "sideDiamondCarat", input: caratInput, unit: "caratUnit", featured: true },
  { name: "readyToShipSetting", column: "ready_to_ship_setting", label: "setting", input: { type: "text", maxLength: 140 } },
  { name: "readyToShipRingSize", column: "ready_to_ship_ring_size", label: "ringSize", input: { type: "text", maxLength: 60 } },
  { name: "readyToShipResizable", column: "ready_to_ship_resizable", label: "resizing" },
  { name: "readyToShipDiamondCount", group: "totals", column: "ready_to_ship_diamond_count", label: "diamondCount", input: diamondCountInput, unit: "piecesUnit" },
  { name: "readyToShipTotalDiamondCarat", group: "totals", column: "ready_to_ship_total_diamond_carat", label: "totalCarat", input: caratInput, unit: "caratUnit" },
  { name: "readyToShipCenterDiamondCarat", group: "diamonds", column: "ready_to_ship_center_diamond_carat", label: "centerCarat", input: caratInput, unit: "caratUnit" }
];

export function parseReadyToShipSpec({ name, input, choices }, value) {
  const trimmed = typeof value === "string" ? value.trim() : value;
  if (trimmed === null || trimmed === "") return null;

  if (choices) {
    if (choices.includes(trimmed)) return trimmed;
  } else if (!input) {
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

export function calculateReadyToShipDiamondTotals(specs) {
  const sideCount = specs.readyToShipSideDiamondCount;
  const sideCarat = specs.readyToShipSideDiamondCarat;
  const centerCarat = specs.readyToShipCenterDiamondCarat;
  const includesCenter = Number(centerCarat) > 0;
  const sideOnly = specs.readyToShipExcludesCenterStone === "excluded" && !includesCenter;
  const totals = {};

  if (sideCount !== "" && (includesCenter || sideOnly)) {
    totals.readyToShipDiamondCount = String(Number(sideCount) + Number(includesCenter));
  }

  if (includesCenter && (Number(sideCarat) > 0 || sideCount === "0")) {
    totals.readyToShipTotalDiamondCarat = String(Number((Number(centerCarat) + Number(sideCarat)).toFixed(4)));
  } else if (sideOnly && Number(sideCarat) > 0) {
    totals.readyToShipTotalDiamondCarat = sideCarat;
  }

  return totals;
}

export function getReadyToShipSummary(product, labels, locale, centerShape, { hideSize = false } = {}) {
  const setting = getReadyToShipSpecRows(product.readyToShipSpecs, labels, locale, { group: "setting", hideSize });
  const diamonds = getReadyToShipSpecRows(product.readyToShipSpecs, labels, locale, { group: "diamonds" });
  const values = new Map(diamonds);
  const center = values.get(labels.centerCarat);
  const sideDesign = values.get(labels.sideDiamondDetails);
  const sideCount = values.get(labels.sideDiamondCount);
  const sideWeight = values.get(labels.sideDiamondCarat);

  return {
    setting,
    diamonds: [
      center && [centerShape ? labels.centerWithShape.replace("{shape}", centerShape) : labels.centerDiamond, center],
      sideCount ? [sideDesign || labels.sideDiamonds, sideCount] : sideDesign && [labels.sideDiamonds, sideDesign],
      sideWeight && [labels.weight, sideWeight]
    ].filter(Boolean)
  };
}

export function getReadyToShipSpecRows(specs, labels, locale, { featured, group, hideSize = false } = {}) {
  const number = new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-US", { maximumFractionDigits: 4 });

  return READY_TO_SHIP_SPEC_FIELDS.flatMap(({ name, label, input, choices, unit, featured: isFeatured, group: fieldGroup = "setting" }) => {
    if (featured !== undefined && featured !== Boolean(isFeatured)) return [];
    if (group && group !== fieldGroup) return [];
    if (hideSize && (label === "ringSize" || label === "resizing")) return [];
    const value = specs?.[name];
    if (value == null || value === "") return [];
    if (choices) return choices.includes(value) ? [[labels[label], labels.metalColors[value]]] : [];
    if (!input) return [[labels[label], value ? labels.resizingYes : labels.resizingNo]];
    if (input.type === "text") return [[labels[label], value]];
    return [[labels[label], `${number.format(value)} ${labels[unit]}`]];
  });
}
