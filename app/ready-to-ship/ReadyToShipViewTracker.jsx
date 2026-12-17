"use client";

import { useEffect, useRef } from "react";
import { onCookieConsentChange } from "../lib/cookie-consent";
import { trackEvent } from "../lib/track";

export default function ReadyToShipViewTracker({ itemId, price }) {
  const tracked = useRef(false);

  useEffect(() => {
    let active = true;
    function queueView() {
      // Let GoogleTagManager queue the current consent and container startup first.
      queueMicrotask(() => {
        if (active && !tracked.current) {
          tracked.current = Boolean(trackEvent("view_item", { item_id: itemId, price }));
        }
      });
    }

    queueView();
    const unsubscribe = onCookieConsentChange(queueView);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [itemId, price]);

  return null;
}
