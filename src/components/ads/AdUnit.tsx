"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdUnit({ client, slot }: { client: string; slot: string }) {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    // AdSense marks a unit once it has filled it. Asking twice is an error.
    if (!ref.current || ref.current.dataset.adsbygoogleStatus || ref.current.dataset.asked) return;
    ref.current.dataset.asked = "1";
    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch {
      /* blocked by the browser or an extension: the reserved space stays empty */
    }
  }, []);

  return <ins ref={ref} className="adsbygoogle ad-box" style={{ display: "block" }} data-ad-client={client} data-ad-slot={slot} />;
}
