import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";
import { PAGES_UPDATED, absoluteUrl } from "@/config/site";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES } from "@/lib/directory";
import { GENRES } from "@/lib/genres";
import { organization } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const description =
  "Who runs Atlas Radio, where the station listings come from, how the guides and station pages are made, and what the site does not do.";

export const metadata: Metadata = pageMetadata({ title: "About Atlas Radio", description, path: "/about" });

export default function AboutPage() {
  return (
    <TextPage
      title="About Atlas Radio"
      path="/about"
      lead="Atlas Radio is a free directory and player for live radio. Pick a place, press play, and hear what people there are hearing right now."
      updated={PAGES_UPDATED.about}
      graph={[
        organization(),
        { "@type": "AboutPage", "@id": `${absoluteUrl("/about")}#page`, url: absoluteUrl("/about"), name: "About Atlas Radio", description },
      ]}
    >
      <h2>Why it exists</h2>
      <p>
        Streaming services know what you already like. Radio does not, and that is its charm. A breakfast show in Nairobi, a
        football phone-in in Buenos Aires or a midnight jazz program in Oslo is made for the people who live there, not
        for an algorithm. Atlas Radio puts those stations on one dial so that you can listen in.
      </p>
      <p>
        The site is an independent project, built and maintained by Moses Adera. It is not owned by a broadcaster, a record
        label or a streaming company.
      </p>

      <h2>Where the stations come from</h2>
      <p>
        Station names, stream addresses, languages, tags and bitrates come from{" "}
        <a href="https://www.radio-browser.info" target="_blank" rel="noopener">
          Radio Browser
        </a>
        , an open database that volunteers and broadcasters keep up to date. We take a snapshot of it for the {COUNTRIES.length}{" "}
        country pages and {GENRES.length} genre pages and leave out streams that were not working, not served over a secure connection
        or listed twice. When you search or ask for more stations, your browser asks Radio Browser directly, so those results are
        live.
      </p>
      <p>
        {STATION_PAGES.length} stations have a <Link href="/stations">page of their own</Link>. We choose them one by one, so that
        every part of the world and every kind of radio is there: national broadcasters, city stations, student radio, a few that
        exist only online. They come first in the lists, followed by the stations that people play most. No station can pay for
        a place.
      </p>
      <p>
        When you press play, the sound comes straight from the station&rsquo;s own server. We do not record, store, copy or
        re-broadcast it.
      </p>

      <h2>How the guides are written</h2>
      <p>
        Every country and genre page has a guide written for this site: who the public broadcaster is, which languages you
        will hear, how radio arrived there, and what music to listen out for. The figures beside the text, such as the number
        of stations, the most common languages or the share of high-quality streams, are counted from the station snapshot
        and are dated on each page. Station pages say who runs the station, what it is known for and what to listen for.
      </p>
      <p>
        The texts were drafted with the help of AI and checked against published sources. We try hard to be accurate, and
        we would rather leave a fact out than guess it. If something is wrong or out of date, please{" "}
        <Link href="/contact">tell us</Link> and we will correct it.
      </p>

      <h2>How song titles work</h2>
      <p>
        Many stations send the name of the current song inside the audio stream. A small service on our side reads that text
        and looks up the cover in public music catalogs. If a station sends nothing, the player says so instead of
        guessing.
      </p>

      <h2>What you can do here</h2>
      <ul>
        <li>
          Browse <Link href="/countries">by country</Link>, <Link href="/genres">by genre</Link> or{" "}
          <Link href="/stations">by station</Link>, with no account.
        </li>
        <li>Press Teleport to land on a random live station somewhere else in the world.</li>
        <li>Save favorite stations and songs. They stay in your browser.</li>
        <li>Fall asleep to a timer, wake up to an alarm, and mix rain or café noise under the radio.</li>
        <li>Put a small player for any station on your own website.</li>
      </ul>
      <p>
        A <Link href="/how-it-works">short film</Link> shows where everything is.
      </p>

      <h2>How the site is paid for</h2>
      <p>
        Atlas Radio is free. It may show advertising through Google AdSense, always labeled and kept away from the player
        controls. Advertisers have no say in which stations are listed or what the guides say. The{" "}
        <Link href="/privacy">Privacy Policy</Link> explains what that means for your data and how to opt out of personalized
        ads.
      </p>
    </TextPage>
  );
}
