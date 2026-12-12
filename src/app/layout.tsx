import type { Metadata, Viewport } from "next";
import "./globals.css";
import PlayerBar from "@/components/PlayerBar";
import TeleportOverlay from "@/components/TeleportOverlay";
import TimersHost from "@/components/TimersHost";
import PwaHost from "@/components/PwaHost";

export const metadata: Metadata = {
  metadataBase: new URL("https://atlas-radio.com"),
  title: { default: "Atlas Radio | Live Radio from Every Country", template: "%s" },
  description: "Stream thousands of live FM, AM, and online radio stations from over 200 countries around the world. Teleport across global timezones, explore local music, news, and sports free.",
keywords: ["live radio", "online radio", "world radio", "internet radio", "FM radio online", "international radio stations", "Atlas Radio"],
applicationName: "Atlas Radio",
alternates: { canonical: "https://atlas-radio.com" },
openGraph: { title: "Atlas Radio | Live Radio from Every Country", description: "Stream thousands of live FM, AM, and online radio stations from over 200 countries around the world.", url: "https://atlas-radio.com", siteName: "Atlas Radio", type: "website" },
twitter: { card: "summary_large_image", title: "Atlas Radio | Live Radio from Every Country", description: "Stream thousands of live FM, AM, and online radio stations from over 200 countries around the world." },
manifest: "/manifest.webmanifest",
icons: { apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }] },
appleWebApp: { capable: true, title: "Atlas Radio", statusBarStyle: "black-translucent" },
formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  viewportFit: "cover", // use the whole screen on phones with a notch
};

// Runs before first paint so there is no light/dark flash.
const themeScript = `
(function () {
  try {
    var t = localStorage.getItem('atlas-theme') || 'system';
    var dark = t === 'dark' ||
      (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
              <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3908203094786754" crossOrigin="anonymous" />
              <meta name="impact-site-verification" content="9e8647ef-f75b-43d9-930a-e371ac271523" {...({ value: "9e8647ef-f75b-43d9-930a-e371ac271523" } as Record<string, string>)} />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <PwaHost />
        {children}
        <PlayerBar />
        <TeleportOverlay />
        <TimersHost />
      </body>
    </html>
  );
}
