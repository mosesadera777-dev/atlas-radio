"use client";

import { Download } from "lucide-react";
import { usePwa } from "@/store/pwa";
import { promptInstall } from "@/lib/pwa";

export default function InstallButton() {
  const canInstall = usePwa((s) => s.canInstall);
  const isIos = usePwa((s) => s.isIos);
  const installed = usePwa((s) => s.installed);

  if (installed || (!canInstall && !isIos)) return null;

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      aria-label="Install Atlas Radio on this device"
      title="Install Atlas Radio on this device"
      className="key max-xl:w-10 max-xl:px-0"
    >
      <Download className="size-[1.1rem]" aria-hidden="true" />
      <span className="hidden xl:inline">Install</span>
    </button>
  );
}
