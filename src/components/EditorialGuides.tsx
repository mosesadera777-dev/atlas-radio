import React from "react";
import { BookOpen, Globe2, Radio, HelpCircle } from "lucide-react";

const h = React.createElement;

export function HomeEditorialSection() {
  const articles = [
    {
      title: "The Evolution of Global Internet Radio & Live Streaming",
      body: "From early shortwave AM/FM transmitters to modern high-bitrate AAC and MP3 internet streams, live radio remains the most immediate window into local culture worldwide. Unlike algorithm-driven playlists that repeat familiar tracks, independent community stations, public broadcasters, and local FM relays curate real-time programming shaped by human DJs, breaking regional news, and live studio sessions.",
    },
    {
      title: "Exploring Regional Music Scenes Across Five Continents",
      body: "Tuning into local broadcasts lets listeners experience authentic regional sounds as they happen—from Afrobeats, Amapiano, and Bongo Flava across Nairobi, Lagos, and Johannesburg to late-night jazz in Paris, electronic sets in Berlin, Latin rhythms in Bogota, and city-pop broadcasts in Tokyo. Each country directory on Atlas Radio highlights active local stations alongside genre tags so you can explore effortlessly.",
    },
    {
      title: "How Live ICY Metadata & Track Discovery Work",
      body: "Many internet radio servers embed real-time ICY (Shoutcast/Icecast) metadata frames directly inside the audio stream. Atlas Radio reads these live stream titles without interrupting playback, allowing you to see the artist and song currently on air, bookmark favorite discoveries into your personal Saved Tracks list, and open full tracks on YouTube or Spotify in one click.",
    },
  ];

  const faqs = [
    {
      q: "Is Atlas Radio completely free to listen to?",
      a: "Yes. Every public live radio stream indexed on Atlas Radio is free to access directly in your desktop or mobile web browser with no account registration or subscription required.",
    },
    {
      q: "How do I save songs I hear while listening to a station?",
      a: "Whenever a station broadcasts live track metadata, a Now Playing bar appears above the bottom audio player. Click Save to store the song in your personal Discovered & Saved Tracks list, or use the quick YouTube and Spotify links.",
    },
    {
      q: "Why do some FM stations take a few seconds to start or lack song titles?",
      a: "Live broadcasts connect directly to each station's official streaming server. Some terrestrial FM relays use HLS audio chunks that buffer for 2–3 seconds before starting, and not all broadcasters transmit text metadata alongside their audio feed.",
    },
  ];

  return h("section", { className: "mt-12 space-y-8 rounded-3xl border border-white/10 bg-slate-900/55 p-6 sm:p-8 backdrop-blur-md" },
    h("div", { className: "space-y-2" },
      h("div", { className: "inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200" },
        h(BookOpen, { className: "h-3.5 w-3.5" }),
        "Listener Guide & Broadcasting Insights"
      ),
      h("h2", { className: "text-xl font-extrabold text-white sm:text-2xl" }, "Discover Live Radio Culture & Local Music Worldwide"),
      h("p", { className: "text-sm leading-relaxed text-slate-300" },
        "Atlas Radio connects listeners with thousands of live AM, FM, and digital internet radio stations across more than 200 countries and territories. Whether you are following international news, practicing a new language, or discovering underground music scenes, our directory organizes global broadcasts by country, city, and musical genre."
      )
    ),
    h("div", { className: "grid gap-5 md:grid-cols-3" },
      articles.map((art) =>
        h("article", { key: art.title, className: "rounded-2xl border border-white/10 bg-slate-950/60 p-5 space-y-2.5" },
          h("h3", { className: "text-sm font-bold leading-snug text-white" }, art.title),
          h("p", { className: "text-xs leading-relaxed text-slate-300" }, art.body)
        )
      )
    ),
    h("div", { className: "border-t border-white/10 pt-6 space-y-4" },
      h("h3", { className: "flex items-center gap-2 text-base font-bold text-white" },
        h(HelpCircle, { className: "h-4 w-4 text-cyan-400" }),
        "Frequently Asked Questions"
      ),
      h("div", { className: "grid gap-4 md:grid-cols-3" },
        faqs.map((item) =>
          h("div", { key: item.q, className: "rounded-2xl border border-white/10 bg-slate-950/40 p-4 space-y-1.5" },
            h("h4", { className: "text-xs font-bold text-amber-200" }, item.q),
            h("p", { className: "text-xs leading-relaxed text-slate-300" }, item.a)
          )
        )
      )
    )
  );
}

export function DirectoryEditorialNote({ label, kind }: { label: string; kind: "country" | "genre" }) {
  const title = kind === "country"
    ? `About Live Radio Broadcasting in ${label}`
    : `Exploring ${label} Radio Stations Worldwide`;

  const p1 = kind === "country"
    ? `Radio remains one of the most vibrant sources of daily news, sports commentary, talk programming, and regional music across ${label}. Listeners tuning into ${label} stations on Atlas Radio can hear live broadcasts directly from local studios, ranging from national public networks and urban hit music channels to independent community broadcasters.`
    : `${label} radio stations bring together curated playlists, live DJ sets, and specialist programming from broadcasters around the globe. Whether you prefer classic recordings, contemporary hits, or regional variations of ${label}, live streaming lets you discover new tracks continuously without repetitive algorithmic loops.`;

  const p2 = kind === "country"
    ? `Use the station cards above to start streaming immediately in your browser, save your favorite ${label} channels for quick access, or check the live Now Playing bar whenever a broadcaster shares real-time song and artist metadata.`
    : `Select any ${label} station above to begin instant playback. Stations broadcasting ICY stream metadata will automatically display the current artist and track title above the player so you can bookmark songs into your Saved Tracks list.`;

  return h("section", { className: "mt-8 rounded-2xl border border-white/10 bg-slate-900/50 p-6 space-y-3" },
    h("h2", { className: "flex items-center gap-2 text-base font-bold text-white" },
      h(kind === "country" ? Globe2 : Radio, { className: "h-4 w-4 text-amber-300" }),
      title
    ),
    h("p", { className: "text-xs leading-relaxed text-slate-300" }, p1),
    h("p", { className: "text-xs leading-relaxed text-slate-300" }, p2)
  );
}
