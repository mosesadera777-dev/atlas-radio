"use client";

import { useSyncExternalStore } from "react";

interface Funding {
  callbackQueue?: { push: (fn: () => void) => void };
  showRevocationMessage?: () => void;
}
declare global {
  interface Window {
    googlefc?: Funding;
  }
}

// The consent script loads late, so look for it a few times and then stop.
function subscribe(notify: () => void) {
  let checks = 0;
  const id = setInterval(() => {
    notify();
    if (++checks >= 10 || window.googlefc?.showRevocationMessage) clearInterval(id);
  }, 1000);
  return () => clearInterval(id);
}

/**
 * Reopens Google's consent message, so that visitors in regions that need one
 * can change their mind about advertising cookies. Hidden where Google does not
 * show the message.
 */
export default function ConsentButton() {
  const available = useSyncExternalStore(
    subscribe,
    () => typeof window.googlefc?.showRevocationMessage === "function",
    () => false
  );
  if (!available) return null;
  return (
    <li>
      <button
        type="button"
        className="hover:text-ink hover:underline"
        onClick={() => window.googlefc?.callbackQueue?.push(() => window.googlefc?.showRevocationMessage?.())}
      >
        Cookie consent
      </button>
    </li>
  );
}
