import { Suspense } from "react";
import type { Metadata } from "next";
import EmbedPlayer from "@/components/EmbedPlayer";

/*
 * The small player that other websites show in an iframe. It has no content of
 * its own, so it stays out of search results. There is no canonical on
 * purpose: "noindex" together with a canonical to another page sends two
 * different signals.
 */
export const metadata: Metadata = {
  title: { absolute: "Atlas Radio player" },
  robots: { index: false, follow: true },
};

export default function EmbedPage() {
  return (
    <main>
      <Suspense fallback={<p className="grid h-dvh place-items-center bg-surface text-sm text-muted">Loading the player</p>}>
        <EmbedPlayer />
      </Suspense>
    </main>
  );
}
