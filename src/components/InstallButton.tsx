"use client";

import { usePwa } from "@/store/pwa";
import { promptInstall } from "@/lib/pwa";

export default function InstallButton() {
  const canInstall = usePwa((s) => s.canInstall);
  const isIos = usePwa((s) => s.isIos);
  const installed = usePwa((s) => s.installed);

  if (installed || (!canInstall && !isIos)) return null;

  return (
    <button
      onClick={() => void promptInstall()}
      title="Install Atlas Radio on this device"
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-indigo-500 px-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
    >
      <span aria-hidden="true">📲</span>
      <span className="hidden sm:inline">Install app</span>
      <span className="sm:hidden">Install</span>
    </button>
  );
}
