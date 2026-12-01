// Value coercions used by more than one domain module.


export function parseMoneyAmount(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const normalized = String(value).replace(/,/g, "").trim();
  const amount = Number(normalized);

  return Number.isFinite(amount) ? amount : null;
}

export function cleanOptionalText(value) {
  const text = String(value || "").trim();
  return text || null;
}

export function getMetadata(row) {
  const metadata = row?.metadata;

  return metadata && typeof metadata === "object" && !Array.isArray(metadata) ? metadata : {};
}

// Every row of a table. PostgREST returns at most 1000 rows per request, so a
// bare select() on a big table (product_images) silently stops at 1000. Same
// { data, error } shape as a single select.
export async function selectAllRows(supabase, table, columns, pageSize = 1000) {
  const data = [];

  for (let from = 0; ; from += pageSize) {
    const { data: page, error } = await supabase
      .from(table)
      .select(columns)
      .order("id")
      .range(from, from + pageSize - 1);

    if (error) return { data: null, error };

    data.push(...(page || []));
    if (!page || page.length < pageSize) return { data, error: null };
  }
}
