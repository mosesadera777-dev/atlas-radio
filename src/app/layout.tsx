import type { Metadata, Viewport } from "next";
import "./globals.css";
import PlayerBar from "@/components/PlayerBar";
import TeleportOverlay from "@/components/TeleportOverlay";
import TimersHost from "@/components/TimersHost";
import PwaHost from "@/components/PwaHost";

export const metadata: Metadata = {
  title: "Atlas Radio | Live radio from every country",
  description: "Explore live radio stations from around the world.",
  applicationName: "Atlas Radio",
  manifest: "/manifest.webmanifest",
  // The browser-tab icon comes from src/app/favicon.ico automatically.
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
