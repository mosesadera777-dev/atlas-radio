"use client";

import { useEffect } from "react";
import { Shuffle } from "lucide-react";
import { teleport, warmTeleport } from "@/lib/teleport";
import { useTeleportUi } from "@/store/teleport";

export default function TeleportButton({ large = false }: { large?: boolean }) {
  const busy = useTeleportUi((s) => s.phase !== "idle");

  // Prepare a few destinations once the page is quiet, so the first press is instant.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => warmTeleport());
    return () => cancel(id);
  }, []);

  return (
    <button
      type="button"
      onClick={() => void teleport()}
      disabled={busy}
      aria-label={large ? undefined : "Teleport to a random live station"}
      title="Teleport to a random live station"
      className={`key key-main ${large ? "min-h-12 px-5 text-base" : "max-sm:w-10 max-sm:px-0"}`}
    >
      <Shuffle className="size-[1.1rem]" aria-hidden="true" />
      {large ? (
        <span>
          Teleport me<span className="max-sm:hidden"> somewhere</span>
        </span>
      ) : (
        <span className="hidden sm:inline">Teleport</span>
      )}
    </button>
  );
}
