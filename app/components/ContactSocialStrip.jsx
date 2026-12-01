"use client";

import { useLocale } from "../hooks/useLocale";
import { SOCIAL_LINKS } from "../lib/social-links";
import SocialIcon from "./SocialIcon";

// Shown beside every "contact Maris" form so customers who would rather chat
// than wait for an email can reach the shop's accounts in one tap.
export default function ContactSocialStrip({ className = "" }) {
  const { t } = useLocale();
  const copy = t.lead;

  return (
    <aside className={`contact-social-strip${className ? ` ${className}` : ""}`} aria-label={copy.socialTitle}>
      <p className="contact-social-strip__title">{copy.socialTitle}</p>
      <p className="contact-social-strip__text">{copy.socialText}</p>
      <div className="contact-social-strip__links">
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.key}
            className={`contact-social-strip__link is-${item.key}`}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon label={item.label} />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </aside>
  );
}
