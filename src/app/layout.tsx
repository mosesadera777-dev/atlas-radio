import type { Metadata, Viewport } from "next";
import { Archivo, Azeret_Mono } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/config/site";
import { displayScript } from "@/lib/display-script";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
// Readouts only (times, bitrates, coordinates), so it is not worth a preload.
const azeret = Azeret_Mono({ subsets: ["latin"], weight: "400", variable: "--font-azeret", display: "swap", preload: false });

/*
 * No canonical here on purpose. A canonical in the root layout is inherited by
 * every page that forgets its own, which tells Google they are all copies of
 * the homepage. Pages build theirs with pageMetadata() in lib/metadata.ts.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: live radio from every country`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  // Next.js adds favicon.ico, which ends at 48 pixels. Google recommends a larger icon for its results.
  icons: {
    icon: [{ url: "/icons/v2-favicon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/v2-apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3efe7" },
    { media: "(prefers-color-scheme: dark)", color: "#12100e" },
  ],
  viewportFit: "cover", // use the whole screen on phones with a notch
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${azeret.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
