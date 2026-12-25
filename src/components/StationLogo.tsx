"use client";

import { useState } from "react";

/** Up to two initials that identify a station: "Radio Citizen 106.7" gives "RC". */
export function monogram(name: string): string {
  const words = name
    .replace(/\([^)]*\)/g, " ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => /^\p{L}/u.test(w));
  if (words.length === 0) return name.trim().slice(0, 2).toUpperCase() || "FM";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** The station's own icon over a monogram plate, which stays visible if the icon is missing or broken. */
export default function StationLogo({ name, favicon, size = 56 }: { name: string; favicon: string; size?: number }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const url = (favicon ?? "").trim();
  // Browsers block http images on https sites, so ask for the https version.
  const src = /^https?:\/\//i.test(url) ? url.replace(/^http:\/\//i, "https://") : null;

  return (
    <span
      aria-hidden="true"
      className="well relative inline-flex shrink-0 items-center justify-center overflow-hidden"
      style={{ width: size, height: size }}
    >
      <span className="wordmark text-muted" style={{ fontSize: size * 0.34 }}>
        {monogram(name)}
      </span>
      {src && state !== "failed" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          width={size}
          height={size}
          // The image can finish before React attaches onLoad and onError.
          ref={(img) => {
            if (img?.complete && state === "loading") setState(img.naturalWidth > 0 ? "ready" : "failed");
          }}
          onLoad={() => setState("ready")}
          onError={() => setState("failed")}
          className={`absolute inset-0 h-full w-full bg-white object-contain p-1 transition-opacity duration-200 ${
            state === "ready" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
}
