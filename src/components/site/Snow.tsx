"use client";

import { useEffect, useRef } from "react";
import { useDisplay } from "@/store/display";

interface Flake {
  x: number;
  y: number;
  r: number;
  fall: number; // px per second
  sway: number;
  phase: number;
  spark: boolean;
}

/** A light flurry behind the page: it never covers text and never takes a click. */
export default function Snow() {
  const on = useDisplay((s) => s.ready && s.festive && s.snow);
  return on ? <Flurry /> : null;
}

function Flurry() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let snow = "";
    let gold = "";

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      snow = css.getPropertyValue("--ink").trim();
      gold = css.getPropertyValue("--needle").trim();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.round((width * height) / 19000));
      flakes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.7,
        fall: 14 + Math.random() * 24,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        spark: i % 9 === 0,
      }));
    };

    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.fall * dt;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
        const x = f.x + Math.sin(now / 1600 + f.phase) * f.sway;
        g.globalAlpha = f.spark ? 0.35 + 0.45 * Math.abs(Math.sin(now / 900 + f.phase)) : 0.16 + f.r * 0.12;
        g.fillStyle = f.spark ? gold : snow;
        g.beginPath();
        g.arc(x, f.y, f.r, 0, Math.PI * 2);
        g.fill();
      }
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    readColors();
    resize();
    onVisibility();
    const theme = new MutationObserver(readColors);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-season"] });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
