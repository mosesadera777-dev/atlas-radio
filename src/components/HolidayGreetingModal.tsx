"use client";
import React, { useEffect, useState } from "react";
import { Sparkles, Snowflake, X } from "lucide-react";

const KEY = "atlas_radio_holiday_seen_v1";

export default function HolidayGreetingModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (document.documentElement.getAttribute("data-theme") !== "christmas-glass") return;
    try { if (sessionStorage.getItem(KEY) === "1") return; } catch {}
    const t = window.setTimeout(() => setOpen(true), 450);
    return () => window.clearTimeout(t);
  }, []);

  const close = () => {
    setOpen(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return React.createElement(
    "div",
    { onClick: close, role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md" },
    React.createElement(
      "div",
      { onClick: (e: React.MouseEvent) => e.stopPropagation(), className: "holiday-greeting-card animate-holiday-modal relative w-full max-w-md rounded-3xl p-6 text-center text-white" },
      React.createElement("button", { type: "button", onClick: close, "aria-label": "Close", className: "absolute right-3.5 top-3.5 rounded-full p-1.5 text-amber-200/80 hover:bg-white/10 hover:text-white" }, React.createElement(X, { className: "h-4 w-4" })),
      React.createElement("div", { className: "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/60 bg-amber-400/15 text-amber-300" }, React.createElement(Sparkles, { className: "h-6 w-6" })),
      React.createElement("p", { className: "text-[11px] font-semibold uppercase tracking-widest text-amber-300" }, "Season's Greetings"),
      React.createElement("h2", { className: "mt-1 text-2xl font-extrabold tracking-tight text-white" }, "Merry Christmas & Happy New Year!"),
      React.createElement("p", { className: "mt-2.5 text-sm leading-relaxed text-slate-100" }, "Wishing you warmth, joy, and wonderful music from every corner of the globe this holiday season. Tune in to live festive stations from over 200 countries!"),
      React.createElement(
        "button",
        { type: "button", onClick: close, className: "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/70 bg-gradient-to-r from-red-600 to-red-700 px-5 py-3 text-sm font-bold text-white shadow-lg hover:from-red-500 hover:to-red-600" },
        React.createElement(Snowflake, { className: "h-4 w-4 text-amber-300" }),
        "Celebrate & Continue to Atlas Radio"
      )
    )
  );
}
