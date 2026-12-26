import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Bookmark, ChevronUp, Download, Heart, ListMusic, MoonStar, Shuffle, type LucideIcon } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import HowTo from "@/components/film/HowTo";
import JsonLd from "@/components/JsonLd";
import { FILM } from "@/content/how-to";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES } from "@/lib/directory";
import { GENRES } from "@/lib/genres";
import { breadcrumbList, howToFilm } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const path = "/how-it-works";
const title = "How to use Atlas Radio";
const description =
  "A short film and six steps: turn the dial, tune in, save stations and songs, teleport to another country, browse by genre and set the sleep timer.";

export const metadata: Metadata = pageMetadata({ title, description, path });

const crumbs = [
  { name: "Home", path: "/" },
  { name: "How it works", path },
];

/** A key of the app, with the same drawing as there. */
const Key = ({ Icon, children }: { Icon: LucideIcon; children: string }) => (
  <span className="whitespace-nowrap text-ink">
    <Icon className="mr-1 inline size-[1.05em] align-[-0.16em]" aria-hidden="true" />
    {children}
  </span>
);

const texts: Record<string, ReactNode> = {
  dial: (
    <>
      The front page opens on a dial with {COUNTRIES.length} capitals, printed where they lie on the map from west to east. Drag it
      sideways, press a city, or use the two arrows beside the name. The globe turns along.
    </>
  ),
  "tune-in": (
    <>
      Press Tune in to hear a station from the place under the needle. The player stays at the bottom of the screen while you look
      around, and once the radio is on, it changes the station as you turn the dial. When a station sends the name of the song, you see
      it in the player, often with its cover.
    </>
  ),
  save: (
    <>
      On a phone, <Key Icon={ChevronUp}>the small arrow</Key> in the player opens a second row of keys. <Key Icon={Heart}>The heart</Key>{" "}
      keeps the station, and <Key Icon={Bookmark}>the bookmark</Key> keeps the song. You find your stations on the front page under
      Favorites and your songs behind <Key Icon={ListMusic}>the list</Key> in the player. Everything stays in your own browser, so there is
      no account to make.
    </>
  ),
  teleport: (
    <>
      <Key Icon={Shuffle}>The crossed arrows</Key> at the top of every page take you to a live station somewhere in the world. It starts to
      play, and the page of its country opens. Press the key again and you are somewhere else.
    </>
  ),
  browse: (
    <>
      The menu leads to every country, to {GENRES.length} genres and to {STATION_PAGES.length} stations with a page of their own. A
      country’s page has its live stations, the local time and a short history of its radio. There, on the genre pages and on the front
      page you can search the stations by name, country, genre and language.
    </>
  ),
  sleep: (
    <>
      Press <Key Icon={MoonStar}>the moon</Key> and choose 15, 30 or 60 minutes. When the time is up, the radio stops by itself. The same
      panel has a wake-up alarm, and rain, a crackling record, a café or night traffic to mix under the station.
    </>
  ),
};

export default function HowItWorksPage() {
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd graph={[breadcrumbList(crumbs), howToFilm({ path, name: title, description })]} />
      <Breadcrumbs crumbs={crumbs} />
      <header className="mb-10 mt-6 max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Watch it in {FILM.seconds} seconds, or read it step by step. The film starts without sound, so the radio can play on. Turn on the
          voice to have every step explained, and the radio waits until it is done.
        </p>
      </header>

      <HowTo texts={texts} />

      <section aria-labelledby="home-screen" className="prose-atlas mt-16">
        <h2 id="home-screen">Atlas Radio on your Home Screen</h2>
        <p>
          On an iPhone or iPad, open atlas-radio.com in Safari. Tap the three dots, then <strong>Share</strong>, then{" "}
          <strong>Add to Home Screen</strong>. On older iPhones, Share is in the toolbar. On Android and in Chrome or Edge on a computer, press{" "}
          <Key Icon={Download}>the install key</Key> at the top of the page. The radio then opens like an app, without the bars of the
          browser.
        </p>
        <h2>If a station does not start</h2>
        <p>
          Small stations switch off at night or move their stream. The player tries again by itself. If it stays quiet, turn the dial a
          little further or <Link href="/stations">pick another station</Link>.
        </p>
        <p className="text-sm text-muted">
          The film is an animation, made with pictures of the real app, and its voice is made by a computer. The songs in it are examples and
          were not on the air at that moment.
        </p>
      </section>
    </div>
  );
}
