"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { usePwa } from "@/store/pwa";
import { applyUpdate, closeIosHint, dismissUpdate, initPwa } from "@/lib/pwa";

const NewIcon = dynamic(() => import("./NewIcon"), { ssr: false });

export default function PwaHost() {
  const offline = usePwa((s) => s.offline);
  const updateReady = usePwa((s) => s.updateReady);
  const iosHintOpen = usePwa((s) => s.iosHintOpen);
  const iconNotice = usePwa((s) => s.iconNotice);

  useEffect(() => {
    initPwa();
  }, []);

  return (
    <>
      {offline && (
        <div role="status" className="fixed inset-x-0 top-0 z-50 border-b border-line bg-raised px-4 pb-2 text-center text-sm">
          <p className="pt-safe">
            <span className="inline-block pt-2">
              You’re offline. Favorites and recent stations are still here, but radio needs a connection.
            </span>
          </p>
        </div>
      )}

      {iconNotice && <NewIcon notice={iconNotice} />}

      {updateReady && !iconNotice && (
        <div
          role="alertdialog"
          aria-label="Update available"
          className="panel rise fixed inset-x-3 bottom-28 z-50 mx-auto max-w-sm bg-raised p-4 shadow-2xl"
        >
          <p className="font-semibold">A new version is ready</p>
          <p className="mt-1 text-sm text-muted">Reloading pauses the radio for a moment.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={applyUpdate} className="key key-main">
              Reload now
            </button>
            <button type="button" onClick={dismissUpdate} className="key">
              Later
            </button>
          </div>
        </div>
      )}

      {iosHintOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onClick={closeIosHint}
        >
          <div className="panel rise w-full max-w-sm bg-raised p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-semibold">Install Atlas Radio</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] marker:text-needle">
              <li>
                Tap the three dots, then <strong>Share</strong>. On older iPhones, Share is in the toolbar: the square with an
                arrow.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong>. Atlas Radio now opens like an app.
              </li>
            </ol>
            <button type="button" onClick={closeIosHint} className="key key-main mt-5">
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
