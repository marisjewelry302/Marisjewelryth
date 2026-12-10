import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";

// Product photos and turntables are served from Cloudflare R2 when
// NEXT_PUBLIC_MEDIA_BASE_URL is set (its custom domain or r2.dev URL). Rows
// saved before the move still point at Supabase Storage, so both stay allowed.
function readMediaOrigin() {
  try {
    const url = new URL(String(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").trim());
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

const mediaOrigin = readMediaOrigin();
const mediaSource = mediaOrigin ? ` ${mediaOrigin.origin}` : "";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isProduction ? "" : " 'unsafe-eval'"}`,
  // next/font self-hosts Urbanist and Anuphan, so no Google Fonts origin is needed.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `img-src 'self' data: blob: https://*.supabase.co${mediaSource} https://www.googletagmanager.com https://*.google-analytics.com`,
  // Admin uploads PUT straight to R2's S3 endpoint on a signed URL.
  "connect-src 'self' https://*.supabase.co https://*.r2.cloudflarestorage.com https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com",
  // Turntable videos stream from R2 (or Supabase Storage); admin previews a
  // picked file from a blob: URL before it uploads.
  `media-src 'self' blob: https://*.supabase.co${mediaSource}`,
  // Journal articles embed YouTube videos (privacy-enhanced domain only).
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProduction ? ["upgrade-insecure-requests"] : [])
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
  ...(isProduction
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
    : [])
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Product photography is served from R2 (or Supabase Storage); everything
    // else comes from the same origin through the /assets/* route handler.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(mediaOrigin ? [{ protocol: "https", hostname: mediaOrigin.hostname, pathname: "/**" }] : [])
    ],
    formats: ["image/avif", "image/webp"],
    // Vercel's Hobby plan caps image transformations at 5K/month and blocks
    // optimization once exceeded. Serve files as stored (Supabase CDN / /assets)
    // so the quota is never touched. Upload product photos as pre-compressed
    // WebP (~1024px) to keep pages light.
    unoptimized: true
  },
  turbopack: {
    root: projectRoot
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders
      },
      {
        source: "/assets/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000"
          }
        ]
      },
      {
        source: "/assets/css/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400"
          }
        ]
      },
      {
        source: "/assets/js/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400"
          }
        ]
      }
    ];
  },
  async redirects() {
    return [
      {
        source: "/index.html",
        destination: "/",
        permanent: true
      },
      {
        source: "/en",
        destination: "/",
        permanent: true
      },
      // These catalogue pieces were relisted under updated SKU slugs.
      ...[
        ["sr-0019-er", "sr-0019-sg"],
        ["sr-0045-er", "sr-0045-sg"],
        ["sr-0063", "sr-0063-wb"],
        ["sr-0095", "sr-0095-ws"],
        ["sr-0103-wb", "sr-0103-sg"]
      ].flatMap(([previousSlug, currentSlug]) => ["", "/th"].map((prefix) => ({
        source: `${prefix}/product/${previousSlug}`,
        destination: `${prefix}/product/${currentSlug}`,
        permanent: true
      }))),
      {
        source: "/404.html",
        destination: "/",
        permanent: false
      },
      {
        source: "/pages/admin.html",
        destination: "/admin",
        permanent: false
      },
      {
        source: "/pages/admin",
        destination: "/admin",
        permanent: false
      },
      {
        source: "/admin.html",
        destination: "/admin",
        permanent: false
      },
      {
        source: "/pages/product.html",
        destination: "/category/engagement-ring",
        permanent: false
      },
      // The ring builder was retired; bespoke rings are handled by the atelier.
      {
        source: "/design-your-ring",
        destination: "/our-service",
        permanent: true
      },
      // The Wholesale & Retail explainer was folded into the wholesale page.
      {
        source: "/wholesale-retail",
        destination: "/wholesale",
        permanent: true
      },
      {
        source: "/th/wholesale-retail",
        destination: "/th/wholesale",
        permanent: true
      },
      ...[
        ["wedding-set", "/category/wedding-set"],
        ["engagement-ring", "/category/engagement-ring"],
        ["wedding-bands", "/category/wedding-bands"],
        ["mens-wedding-bands", "/category/mens-wedding-bands"],
        ["necklaces-pendants", "/category/necklaces-pendants"],
        ["bracelets", "/category/bracelets"],
        ["earrings", "/category/earrings"],
        ["rings", "/category/rings"],
        ["about-us", "/about-us"],
        ["contact-us", "/contact-us"],
        ["articles", "/journal"],
        ["privacy-policy", "/privacy-policy"],
        ["terms-of-service", "/terms-of-service"],
        ["returns", "/returns"],
        ["shipping", "/shipping"],
        ["our-service", "/our-service"],
        ["oem-jewelry", "/oem-jewelry"],
        ["wholesale-retail", "/wholesale"],
        ["newsletter", "/newsletter"],
        ["request-quote", "/request-quote"],
        ["shopping-bag", "/shopping-bag"],
        ["wishlist", "/wishlist"],
        ["account", "/account"]
      ].map(([source, destination]) => ({
        source: `/pages/${source}.html`,
        destination,
        permanent: true
      })),
      ...[
        "journal-diamond-4c-guide",
        "journal-diamond-real-vs-fake",
        "journal-diamond-ring-care-guide",
        "journal-diamond-ring-shapes-guide",
        "journal-engagement-ring-budget-guide",
        "journal-engagement-vs-wedding-rings",
        "journal-gold-white-gold-platinum-guide",
        "journal-lab-grown-vs-natural-diamond",
        "journal-online-vs-store-ring-shopping",
        "journal-ring-size-guide"
      ].map((slug) => ({
        source: `/pages/${slug}.html`,
        destination: `/journal/${slug}`,
        permanent: true
      })),
      {
        source: "/pages/facebook.html",
        destination: "https://www.facebook.com/share/1JH2idcjPM/",
        permanent: false
      },
      {
        source: "/pages/instagram.html",
        destination: "https://www.instagram.com/maris_jewelry_th?igsh=MXNoeHpxN2VkaTU0NA==",
        permanent: false
      }
    ];
  }
};

export default nextConfig;
