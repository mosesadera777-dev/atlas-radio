<div align="center">

# 🌍 Atlas Radio

**Stream live FM, AM, and internet radio stations from over 200 countries in one click.**

[![Live](https://img.shields.io/badge/live-atlas--radio.com-6366f1)](https://atlas-radio.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[Launch the app →](https://atlas-radio.com) · [Sitemap →](https://atlas-radio.com/sitemap.xml)

</div>

---

## Overview

**Atlas Radio** is a free, browser-based global radio directory built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, and deployed on **Cloudflare** with a custom domain. It has no sign-up walls and plays stations instantly. Country and genre pages are pre-rendered at build time (246 pages in total) for fast loading and search visibility.

---

## Features

* **🌐 Station explorer:** search and filter live stations by country, genre, and spoken language.
* **🧭 Teleport:** one click jumps you into a random local station from somewhere else in the world.
* **🎧 Audio player with sleep timer:** live stream status, volume control, and an auto-stop timer for overnight listening.
* **❤️ Saved on your device:** favorites, recent listening history, and theme preference are stored locally in your browser (`localStorage`). Nothing is sent to a server.
* **🔌 Embeddable player (`/embed`):** a small iframe player, plus a **Copy Embed Code** button on every station card, so blogs, churches, and broadcasters can put a stream on their own site.
* **📈 Static SEO pages:** 219 `/country/[slug]` pages and 17 `/genre/[slug]` pages generated with `generateStaticParams`, plus `sitemap.xml` and `robots.txt`.
* **📄 Site pages:** About, Privacy Policy, and Contact & Sponsorships.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling & icons** | Tailwind CSS, Lucide |
| **Hosting** | Cloudflare (custom domain with SSL) |
| **Search indexing** | Static pages, XML sitemap, Google Search Console |

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/mosesadera777-dev/atlas-radio.git
cd atlas-radio

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Author

Built by **Moses Adera**.
Live project: **[atlas-radio.com](https://atlas-radio.com)**
