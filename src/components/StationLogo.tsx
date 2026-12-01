"use client";

import { useMemo, useState } from "react";

interface Props {
  name: string;
  favicon: string;
  homepage: string;
  size?: number;
}

function buildSources(favicon: string, homepage: string): string[] {
  const sources: string[] = [];

  const fav = (favicon ?? "").trim();
  if (/^https?:\/\//i.test(fav)) {
    // Browsers block http images on https sites, so try the https version.
    sources.push(fav.replace(/^http:\/\//i, "https://"));
  }

  try {
    const host = new URL(homepage).hostname;
    if (host) {
      sources.push(
        `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`
      );
    }
  } catch {
    /* homepage missing or not a valid URL: skip this fallback */
  }

  return sources;
}

function RadioBadge({ name, size }: { name: string; size: number }) {
  // Same station name always gives the same colour.
  const hue = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360;
  const id = `badge-${hue}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 rounded-xl"
      role="img"
      aria-label="Radio station"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${hue} 70% 55%)`} />
          <stop offset="100%" stopColor={`hsl(${(hue + 50) % 360} 70% 40%)`} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${id})`} />
      <g fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.95">
        <path d="M24 24a11 11 0 0 0 0 16" />
        <path d="M40 24a11 11 0 0 1 0 16" />
        <path d="M18 18a20 20 0 0 0 0 28" opacity="0.6" />
        <path d="M46 18a20 20 0 0 1 0 28" opacity="0.6" />
      </g>
      <circle cx="32" cy="32" r="4" fill="white" />
    </svg>
  );
}

export default function StationLogo({ name, favicon, homepage, size = 56 }: Props) {
  const sources = useMemo(() => buildSources(favicon, homepage), [favicon, homepage]);
  const [stage, setStage] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const src = sources[stage];
  if (!src) return <RadioBadge name={name} size={size} />;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 dark:ring-slate-700"
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-slate-200 dark:bg-slate-700" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain p-1"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setStage((s) => s + 1); // try the next source, or the badge
        }}
      />
    </div>
  );
}
