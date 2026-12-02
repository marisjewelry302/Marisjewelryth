// The Ring Style Finder is still being developed, so the live site does not
// show it: no banners, no /ring-guide page, no sitemap entry. Local dev and
// Vercel preview deployments keep it so the work can be checked.
// To launch it, set RING_GUIDE_ENABLED=1 in the Vercel production environment
// (or remove this flag). Server-only: VERCEL_ENV is not sent to the browser.
export const RING_GUIDE_ENABLED =
  process.env.RING_GUIDE_ENABLED === "1" || process.env.VERCEL_ENV !== "production";
