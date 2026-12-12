"use client";
import React, { useEffect, useRef } from "react";

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (document.documentElement.getAttribute("data-theme") !== "christmas-glass") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let id = 0, w = (c.width = window.innerWidth), h = (c.height = window.innerHeight);
    const flakes = Array.from({ length: Math.min(70, Math.floor((w * h) / 24000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2,
      vy: 0.3 + Math.random() * 0.6, d: 0.15 + Math.random() * 0.35, p: Math.random() * 6.28, a: 0.3 + Math.random() * 0.5,
    }));
    const onResize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    window.addEventListener("resize", onResize, { passive: true });
    const tick = () => {
      if (document.documentElement.getAttribute("data-theme") !== "christmas-glass") { ctx.clearRect(0, 0, w, h); return; }
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy; f.p += 0.012; f.x += Math.sin(f.p) * f.d;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = "rgba(240,249,255," + f.a + ")"; ctx.fill();
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", onResize); };
  }, []);
  return React.createElement("canvas", { ref, "aria-hidden": "true", className: "pointer-events-none fixed inset-0 z-0" });
}
