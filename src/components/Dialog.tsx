"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Modal built on the browser's own <dialog>, which traps focus and closes on Escape. */
export default function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="panel m-auto max-h-[85dvh] w-[min(34rem,calc(100vw-2rem))] overflow-hidden bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/60"
    >
      {open && (
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line py-2.5 pl-5 pr-2.5">
            <h2 className="min-w-0 truncate text-lg font-semibold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="key-flat shrink-0">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="overflow-y-auto p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
