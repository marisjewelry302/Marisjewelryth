const STONE_FIELDS = {
  position: "Position",
  type: "Stone type",
  shape: "Shape",
  carats_per_stone: "Carats per stone",
  stone_count: "Number of stones",
  color: "Color or grade",
  clarity: "Clarity",
  cut_grade: "Cut grade",
  dimensions_mm: "Dimensions (mm)",
  setting: "Setting",
  certificate: "Grading lab or report number",
  notes: "Notes"
};

export function getRingCustomizationType(service, brief, ringType) {
  if (service !== "Custom Design" || !brief?.trim()) return null;
  return ["solitaire", "band", "set"].includes(ringType) ? ringType : "other";
}

// Store each group in a single existing inquiry field, alongside the editable
// finder brief. The atelier email and admin can display the readable value.
export function groupRingStoneFields(data) {
  const groups = {};
  const fields = {};

  for (const [name, value] of Object.entries(data)) {
    const match = /^ring_stone\.(center|side|halo|accent|band|additional_\d+)\.([a-z_]+)$/.exec(name);
    if (!match || !Object.hasOwn(STONE_FIELDS, match[2])) {
      fields[name] = value;
      continue;
    }

    const [, group, field] = match;
    (groups[group] ??= []).push(STONE_FIELDS[field] + ": " + value);
  }

  for (const [group, details] of Object.entries(groups)) {
    const key = group.startsWith("additional_") ? "stone_group_" + group.slice(11) : group + "_stones";
    fields[key] = details.join(" | ");
  }

  return fields;
}
