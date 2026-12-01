"use client";

import { useEffect } from "react";
import { Shuffle } from "lucide-react";
import { teleport, warmTeleport } from "@/lib/teleport";
import { useTeleportUi } from "@/store/teleport";

export default function TeleportButton() {
  const busy = useTeleportUi((s) => s.phase !== "idle");

  // Prepare a few destinations in the background so the first click is instant.
  useEffect(() => {
    warmTeleport();
  }, []);

  return (
    <button
      onClick={() => void teleport()}
      disabled={busy}
      aria-label="Teleport to a random live station"
      title="Teleport to a random live station"
      className="inline-flex h-9 items-center gap-2 rounded-full bg-indigo-600 px-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:opacity-60 sm:px-4"
    >
      <Shuffle className="h-4 w-4" />
      <span className="hidden sm:inline">Teleport</span>
    </button>
  );
}
