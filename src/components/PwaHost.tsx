"use client";

import { useEffect } from "react";
import { usePwa } from "@/store/pwa";
import { applyUpdate, closeIosHint, dismissUpdate, initPwa } from "@/lib/pwa";

export default function PwaHost() {
  const offline = usePwa((s) => s.offline);
  const updateReady = usePwa((s) => s.updateReady);
  const iosHintOpen = usePwa((s) => s.iosHintOpen);

  useEffect(() => {
    initPwa();
  }, []);

  return (
    <>
      {offline && (
        <div
          role="status"
          className="bg-amber-500 px-4 py-1.5 text-center text-xs font-medium text-slate-950"
        >
          You’re offline. Favorites and recent stations are here, but radio needs a connection.
        </div>
      )}

      {updateReady && (
        <div
          role="alertdialog"
          aria-label="Update available"
          className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-sm rounded-2xl bg-slate-900 p-4 text-white shadow-2xl ring-1 ring-white/10"
        >
          <p className="font-semibold">A new version is ready</p>
          <p className="mt-1 text-sm text-slate-300">Reloading will pause the radio for a moment.</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={applyUpdate}
              className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium hover:bg-indigo-500"
            >
              Reload now
            </button>
            <button
              onClick={dismissUpdate}
              className="rounded-full px-4 py-1.5 text-sm text-slate-300 hover:text-white"
            >
              Later
            </button>
          </div>
        </div>
      )}

      {iosHintOpen && (
        <div
          role="dialog"
          aria-label="Install on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-4 sm:items-center"
          onClick={closeIosHint}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-lg font-bold">Install Atlas Radio</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
              <li>
                Tap the <strong>Share</strong> button (the square with an arrow) in your browser’s
                toolbar.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong>. Atlas Radio now opens like an app.
              </li>
            </ol>
            <button
              onClick={closeIosHint}
              className="mt-4 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
