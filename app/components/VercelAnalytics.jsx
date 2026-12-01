"use client";

import { Analytics } from "@vercel/analytics/next";

// Vercel Web Analytics is cookieless (no cookies, no stored IP), so unlike GTM it
// is not gated on the cookie banner: it counts every storefront visit, including
// visitors who decline analytics cookies. Admin pages are internal and skipped.
function dropAdmin(event) {
  try {
    const { pathname } = new URL(event.url);
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  } catch {
    return event;
  }
  return event;
}

export default function VercelAnalytics() {
  return <Analytics beforeSend={dropAdmin} />;
}
