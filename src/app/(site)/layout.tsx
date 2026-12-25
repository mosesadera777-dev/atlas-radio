import AdSenseScript from "@/components/ads/AdSenseScript";
import PlayerBar from "@/components/player/PlayerBar";
import PwaHost from "@/components/PwaHost";
import DisplayHost from "@/components/site/DisplayHost";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import TeleportOverlay from "@/components/TeleportOverlay";
import TimersHost from "@/components/TimersHost";

/**
 * Every page except the embedded player and the 404 page, which must not carry
 * ads. The player lives in this layout, so the radio keeps playing while
 * people browse.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdSenseScript />
      {/* Ownership check for the Impact affiliate network. It reads "value", so keep both attributes. */}
      <meta
        name="impact-site-verification"
        content="9e8647ef-f75b-43d9-930a-e371ac271523"
        {...({ value: "9e8647ef-f75b-43d9-930a-e371ac271523" } as Record<string, string>)}
      />
      <a href="#main" className="key key-main fixed left-3 top-3 z-[70] -translate-y-20 focus-visible:translate-y-0">
        Skip to content
      </a>
      <DisplayHost />
      <PwaHost />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <PlayerBar />
      <TeleportOverlay />
      <TimersHost />
    </>
  );
}
