import { NextResponse } from "next/server";

import { DEFAULT_LOCALE, LOCALE_COOKIE, THAI_LOCALE, hasThaiVersion, localizePath } from "./app/lib/i18n.js";

function preferredLocale(acceptLanguage) {
  let locale = DEFAULT_LOCALE;
  let bestQuality = 0;

  for (const range of (acceptLanguage || "").split(",")) {
    const [tag, weight] = range.trim().toLowerCase().split(";");
    const language = tag.trim().split("-")[0];
    if (language !== THAI_LOCALE && language !== DEFAULT_LOCALE) continue;

    const quality = weight === undefined
      ? 1
      : Number(weight.match(/^\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)\s*$/)?.[1]);
    if (quality > bestQuality) {
      locale = language;
      bestQuality = quality;
    }
  }

  return locale;
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  if ((request.method !== "GET" && request.method !== "HEAD") || !hasThaiVersion(pathname)) return;

  const savedLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = savedLocale === DEFAULT_LOCALE || savedLocale === THAI_LOCALE
    ? savedLocale
    : preferredLocale(request.headers.get("accept-language"));
  if (locale !== THAI_LOCALE) return;

  const destination = request.nextUrl.clone();
  destination.pathname = localizePath(pathname, locale);

  return NextResponse.redirect(destination, {
    status: 307,
    headers: { "Cache-Control": "private, no-store" }
  });
}

export const config = {
  matcher: [{
    source: "/((?!(?:api|admin|assets|_next|th)(?:/|$)|.*\\.).*)",
    missing: [
      { type: "header", key: "rsc" },
      { type: "header", key: "next-router-prefetch" },
      { type: "header", key: "purpose", value: "prefetch" },
      { type: "header", key: "sec-purpose", value: "prefetch.*" }
    ]
  }]
};
