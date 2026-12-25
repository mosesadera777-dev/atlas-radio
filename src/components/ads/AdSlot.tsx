import { ADSENSE_CLIENT, AD_UNITS, READ_PAGES, SHOW_AD_SLOTS, type AdPlacement } from "@/config/ads";
import AdSenseScript from "./AdSenseScript";
import AdUnit from "./AdUnit";

/**
 * A place for one ad, and the AdSense code for its page. Google wants the code
 * on every page where ads should appear, and it loads nowhere else.
 *
 * - The height is fixed before the ad loads, so nothing moves (no layout shift).
 * - It has wide margins and only ever sits between blocks of text, never next
 *   to a play button, so nobody presses an ad by accident.
 * - It stays empty on pages whose texts nobody has read yet, see READ_PAGES.
 * - The label uses the wording Google allows: "Advertisements".
 */
export default function AdSlot({ placement, page }: { placement: AdPlacement; page: string }) {
  const read = page in READ_PAGES;
  const unit: string = read ? AD_UNITS[placement] : "";
  const code = read && <AdSenseScript />;
  if (!unit && !SHOW_AD_SLOTS) return code || null;

  return (
    <aside aria-label="Advertisements" className="my-16 border-y border-line py-5 print:hidden">
      {code}
      <p className="text-center text-xs text-muted">Advertisements</p>
      <div className="ad-box mx-auto mt-3">
        {unit ? (
          <AdUnit client={ADSENSE_CLIENT} slot={unit} />
        ) : (
          <div className="grid h-full place-items-center border border-dashed border-line-strong text-sm text-muted">
            Reserved for the “{placement}” ad
          </div>
        )}
      </div>
    </aside>
  );
}
