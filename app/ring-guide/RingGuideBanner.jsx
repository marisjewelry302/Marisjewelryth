import Link from "next/link";
import { THAI_LOCALE, localizePath } from "../lib/i18n";
import { RING_GUIDE_TEXT } from "../lib/ring-guide";
import { RING_GUIDE_ENABLED } from "../lib/ring-guide-flag";
import "../../assets/css/ring-guide.css";

// Collections whose shoppers are choosing a ring design, so the finder is offered
// right under the page header. Other categories show nothing.
export const RING_GUIDE_BANNER_COLLECTIONS = ["engagement-ring", "wedding-bands", "wedding-set"];

export default function RingGuideBanner({ locale = "en", className = "" }) {
  if (!RING_GUIDE_ENABLED) return null;
  const lang = locale === THAI_LOCALE ? "th" : "en";
  const t = RING_GUIDE_TEXT[lang];
  const Title = className.split(" ").includes("ring-guide-banner--home") ? "h2" : "p";

  return (
    <aside className={`ring-guide-banner${className ? ` ${className}` : ""}`} aria-label={t.eyebrow}>
      <div className="ring-guide-banner__copy">
        <Title className="ring-guide-banner__title">{t.bannerTitle}</Title>
        <p className="ring-guide-banner__text">{t.bannerText}</p>
      </div>
      <Link className="ring-guide-banner__cta" href={localizePath("/ring-guide", lang)}>
        {t.bannerCta} <span aria-hidden="true">→</span>
      </Link>
    </aside>
  );
}
