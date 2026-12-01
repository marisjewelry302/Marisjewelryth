"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";

import { useLocale } from "../hooks/useLocale";
import { openCookieSettings } from "../lib/cookie-consent";
import { stripLocale } from "../lib/i18n";
import { BRAND_CONTACT } from "../lib/seo";
import { SOCIAL_LINKS } from "../lib/social-links";
import NewsletterSignup from "./NewsletterSignup";
import SocialIcon from "./SocialIcon";

function SocialLinks() {
  return SOCIAL_LINKS.map((item) => (
    <a key={item.label} href={item.href} aria-label={item.label} target="_blank" rel="noopener noreferrer">
      <SocialIcon label={item.label} />
    </a>
  ));
}

// Published details only (the same constants that feed the JSON-LD); no hours.
function FooterContact({ label }) {
  const { email, phone, displayPhone, address } = BRAND_CONTACT;
  const addressLine = [
    [address.streetAddress, address.addressLocality, address.addressRegion].filter(Boolean).join(", "),
    address.postalCode
  ].filter(Boolean).join(" ");

  return (
    <address className="maris-footer__contact" aria-label={label}>
      <a href={`mailto:${email}`}>{email}</a>
      <a href={`tel:${phone}`}>{displayPhone}</a>
      <span>{addressLine}</span>
    </address>
  );
}

function FooterSectionBody({ section, href, currentPath, contactLabel }) {
  return (
    <div className="maris-footer__panel-inner">
      {section.body && <p>{section.body}</p>}
      {section.links && (
        <div className="maris-footer__links">
          {section.links.map((item) => (
            <Link key={item.href} href={href(item.href)} aria-current={item.href === currentPath ? "page" : undefined}>{item.label}</Link>
          ))}
        </div>
      )}
      {section.key === "brand" && <FooterContact label={contactLabel} />}
      {section.newsletter && <NewsletterSignup source="footer" />}
    </div>
  );
}

// The brand block has nothing to collapse, so on phones it is a plain heading
// over an always-visible panel: no button, nothing that could hide its links.
function StaticFooterSection({ section, href, currentPath, contactLabel }) {
  return (
    <section className="maris-footer__section maris-footer__section--static is-open">
      <h3 className="maris-footer__toggle maris-footer__toggle--static">
        <span className="maris-footer__toggle-label">{section.title}</span>
      </h3>
      <div className="maris-footer__panel">
        <FooterSectionBody section={section} href={href} currentPath={currentPath} contactLabel={contactLabel} />
      </div>
    </section>
  );
}

function FooterSection({ section, href, currentPath, contactLabel }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <section className={`maris-footer__section${isOpen ? " is-open" : ""}`}>
      <button
        className="maris-footer__toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="maris-footer__toggle-label">{section.title}</span>
        <span className="maris-footer__chevron" aria-hidden="true" />
      </button>
      <div
        id={panelId}
        className="maris-footer__panel"
        style={{ maxHeight: isOpen ? 320 : 0 }}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <FooterSectionBody section={section} href={href} currentPath={currentPath} contactLabel={contactLabel} />
      </div>
    </section>
  );
}

export default function SiteFooter() {
  const pathname = usePathname();
  const { t, href } = useLocale();
  const footerSections = t.footer.sections;
  const normalizedPathname = stripLocale(pathname).replace(/\/$/, "") || "/";

  if (normalizedPathname === "/admin" || normalizedPathname.startsWith("/admin/")) {
    return null;
  }

  return (
    <footer data-maris-footer>
      <div className="maris-footer__inner">
        <div className="maris-footer__desktop">
          {footerSections.map((section) => (
            <section className="maris-footer__desktop-col" key={section.key}>
              <h3 className="maris-footer__heading">{section.title}</h3>
              {section.body && <p>{section.body}</p>}
              {section.links && (
                <ul>
                  {section.links.map((item) => (
                    <li key={item.href}>
                      <Link href={href(item.href)} aria-current={item.href === normalizedPathname ? "page" : undefined}>{item.label}</Link>
                    </li>
                  ))}
                </ul>
              )}
              {section.key === "brand" && <FooterContact label={t.footer.contactLabel} />}
              {section.newsletter && <NewsletterSignup source="footer" />}
              {section.key === "brand" && (
                <div className="maris-footer__social">
                  <SocialLinks />
                </div>
              )}
            </section>
          ))}
        </div>

        <div className="maris-footer__mobile">
          <div className="maris-footer__mobile-head">
            <div className="maris-footer__mobile-social">
              <SocialLinks />
            </div>
          </div>
          <div className="maris-footer__sections">
            {footerSections.map((section) => (
              section.key === "brand"
                ? <StaticFooterSection key={section.key} section={section} href={href} currentPath={normalizedPathname} contactLabel={t.footer.contactLabel} />
                : <FooterSection key={section.key} section={section} href={href} currentPath={normalizedPathname} contactLabel={t.footer.contactLabel} />
            ))}
          </div>
        </div>

        <div className="maris-footer__bottom">
          <p className="maris-footer__copyright">{t.footer.copyright}</p>
          <button className="maris-footer__cookie-settings" type="button" onClick={openCookieSettings}>
            {t.footer.cookieSettings}
          </button>
        </div>
      </div>
    </footer>
  );
}
