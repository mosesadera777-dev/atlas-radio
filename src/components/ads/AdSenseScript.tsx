import { ADSENSE_CLIENT } from "@/config/ads";

/** React moves this into <head>, which is where AdSense looks when it verifies the site. */
export default function AdSenseScript() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}
