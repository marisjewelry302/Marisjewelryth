"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fill, localizePath } from "../lib/i18n";
import {
  RING_GUIDE_STEP_NAMES,
  RING_GUIDE_TEXT,
  buildRingGuideSummary,
  findRingGuideOption,
  getRingGuideCatalogueLink,
  getRingGuideSteps,
  pruneRingGuideAnswers,
  rankRingGuideProducts
} from "../lib/ring-guide";
import { RING_GUIDE_PRODUCT_TAGS } from "../lib/ring-guide-products";
import { RING_GUIDE_IMAGES } from "../lib/ring-guide-images";
import { getSocialLink } from "../lib/social-links";
import RingGuideIcon from "./RingGuideIcons";
import ProductCard from "../components/ProductCard";

// Options use the studio's own renders where scripts/ring-guide-images.mjs has
// made one, and the line icon otherwise. The label beside it names the option,
// so the picture is decorative.
function OptionArt({ option }) {
  const image = RING_GUIDE_IMAGES[option.icon];
  if (image) {
    return <Image className="rg-photo" src={image} alt="" width={360} height={360} />;
  }
  return <RingGuideIcon name={option.icon} />;
}

export default function RingGuide({ locale = "en", products = [] }) {
  const lang = locale === "th" ? "th" : "en";
  const t = RING_GUIDE_TEXT[lang];
  const link = (path) => localizePath(path, lang);
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const headingRef = useRef(null);
  const hasMoved = useRef(false);

  const steps = getRingGuideSteps(answers);
  const isResult = stepIndex >= steps.length;
  const step = isResult ? null : steps[stepIndex];
  // Before a ring type is chosen the flow length is unknown; show the
  // solitaire length so the counter does not jump from "1 of 1".
  const total = answers.type ? steps.length : 6;

  // Move keyboard and screen-reader focus to the new question, but not on the
  // first render, so the page does not scroll past its intro on load.
  useEffect(() => {
    if (!hasMoved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [stepIndex]);

  function goTo(index) {
    hasMoved.current = true;
    setCopyStatus("");
    setStepIndex(index);
  }

  function choose(optionId) {
    // A new ring type starts a new flow; other answers are kept so going back
    // to change one choice does not wipe the rest.
    const next = step.id === "type" && answers.type !== optionId
      ? { type: optionId }
      : pruneRingGuideAnswers({ ...answers, [step.id]: optionId });
    setAnswers(next);
    const nextSteps = getRingGuideSteps(next);
    const currentPosition = nextSteps.findIndex((item) => item.id === step.id);
    const firstUnanswered = nextSteps.findIndex((item, index) => index > currentPosition && !next[item.id]);
    goTo(firstUnanswered === -1 ? nextSteps.length : firstUnanswered);
  }

  function restart() {
    setAnswers({});
    goTo(0);
  }

  const summary = isResult ? buildRingGuideSummary(answers, lang) : "";
  const matches = isResult ? rankRingGuideProducts(products, RING_GUIDE_PRODUCT_TAGS, answers) : [];
  const line = getSocialLink("line");

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus(t.copied);
    } catch {
      setCopyStatus(t.copyFailed);
    }
  }

  return (
    <main id="main-content" className="placeholder-main content-page site-main ring-guide-page">
      <section className="ring-guide">
        <header className="ring-guide__intro">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>
        </header>

        {!isResult ? (
          <div className="ring-guide__panel">
            <div className="ring-guide__progress">
              <span>{fill(t.stepOf, { current: stepIndex + 1, total })}</span>
              <span className="ring-guide__bar" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={total} aria-valuenow={stepIndex + 1}>
                <span style={{ width: `${((stepIndex + 1) / total) * 100}%` }} />
              </span>
            </div>

            <fieldset className="ring-guide__step">
              <legend className="ring-guide__legend">
                <span ref={headingRef} tabIndex={-1} className="ring-guide__question">{step.title[lang]}</span>
                <span className="ring-guide__hint">{step.hint[lang]}</span>
              </legend>

              <div className="ring-guide__options">
                {step.options.map((option) => {
                  const selected = answers[step.id] === option.id;
                  return (
                    <button
                      type="button"
                      key={option.id}
                      className={`ring-guide__option${selected ? " is-selected" : ""}${option.id === "unsure" ? " is-unsure" : ""}`}
                      aria-pressed={selected}
                      onClick={() => choose(option.id)}
                    >
                      <OptionArt option={option} />
                      <span className="ring-guide__option-label">{option.label[lang]}</span>
                      <span className="ring-guide__option-desc">{option.desc[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="ring-guide__nav">
              {stepIndex > 0 ? (
                <button type="button" className="ring-guide__text-button" onClick={() => goTo(stepIndex - 1)}>
                  ← {t.back}
                </button>
              ) : <span />}
              {answers[step.id] ? (
                <button type="button" className="ring-guide__text-button" onClick={() => goTo(stepIndex + 1)}>
                  {t.next} →
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="ring-guide__panel ring-guide__result">
            <p className="eyebrow">{t.resultEyebrow}</p>
            <h2 ref={headingRef} tabIndex={-1}>{t.resultTitle}</h2>
            <p>{t.resultLead}</p>

            <ol className="ring-guide__summary">
              {steps.map((item, index) => {
                const option = findRingGuideOption(item, answers[item.id]);
                if (!option) return null;
                return (
                  <li key={item.id}>
                    <OptionArt option={option} />
                    <div>
                      <span className="ring-guide__summary-step">{RING_GUIDE_STEP_NAMES[item.id][lang]}</span>
                      <strong>{option.label[lang]}</strong>
                      <span className="ring-guide__option-desc">{option.desc[lang]}</span>
                    </div>
                    <button type="button" className="ring-guide__text-button" onClick={() => goTo(index)}>
                      {t.change}
                      <span className="sr-only"> {RING_GUIDE_STEP_NAMES[item.id][lang]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="ring-guide__actions">
              <Link
                className="ring-guide__cta"
                href={link(`/contact-us?service=${encodeURIComponent("Custom Design")}&ring=${encodeURIComponent(answers.type)}&brief=${encodeURIComponent(summary)}#inquiry-form`)}
              >
                {t.send}
              </Link>
              <Link className="ring-guide__cta ring-guide__cta--ghost" href={link(getRingGuideCatalogueLink(answers))}>
                {t.browse}
              </Link>
              {line?.href ? (
                <a className="ring-guide__cta ring-guide__cta--ghost" href={line.href} target="_blank" rel="noopener noreferrer" onClick={copySummary}>
                  {t.line}
                </a>
              ) : null}
              <button type="button" className="ring-guide__text-button" onClick={copySummary}>{t.copy}</button>
              <button type="button" className="ring-guide__text-button" onClick={restart}>{t.restart}</button>
            </div>
            <p className="ring-guide__status" role="status">{copyStatus}</p>
            <p className="ring-guide__note">{t.note}</p>
          </div>
        )}

        {matches.length ? (
          <section className="ring-guide__matches category-page" aria-labelledby="ring-guide-matches-title">
            <h2 id="ring-guide-matches-title">{t.matchesTitle}</h2>
            <p className="ring-guide__note">{t.matchesLead}</p>
            <div className="products">
              {matches.map((product) => (
                <ProductCard key={product.id || product.sku} product={product} />
              ))}
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
