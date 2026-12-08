import { Suspense } from "react";
import type { Metadata } from "next";
import EmbedPlayer from "@/components/EmbedPlayer";

export const metadata: Metadata = {
  title: "Embed Radio Player | Atlas Radio",
  robots: { index: false, follow: true },
};

export default function EmbedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center bg-slate-950 text-xs text-slate-400">
          Loading Atlas Radio player…
        </div>
      }
    >
      <EmbedPlayer />
    </Suspense>
  );
}
