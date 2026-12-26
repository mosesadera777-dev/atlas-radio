import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";
import { CONTACT_EMAIL, PAGES_UPDATED } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What Atlas Radio stores in your browser, which services it talks to, how Google AdSense and other vendors use cookies, and how to opt out of personalized ads.",
  path: "/privacy",
});

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy Policy"
      path="/privacy"
      lead="You don’t need an account to use Atlas Radio, and we don’t ask for your name or email address. This page explains what is stored on your device, which other services your browser contacts, and how advertising cookies work."
      updated={PAGES_UPDATED.privacy}
    >
      <h2>The short version</h2>
      <ul>
        <li>Your favorites, history, saved songs and settings stay in your browser. We cannot see them.</li>
        <li>When you play a station, your device connects to that station, which can see your IP address.</li>
        <li>
          If the site shows ads, Google and other advertising companies may use cookies, including to show ads based on your
          earlier visits to this and other websites. You can opt out below.
        </li>
        <li>We do not sell personal information.</li>
      </ul>

      <h2>What we store on your device</h2>
      <p>
        The site uses your browser&rsquo;s local storage to remember favorite stations, recently played stations, saved
        songs, volume, theme, festive mode, alarm, ambience mix, caption settings, your answer to the notice about the new app
        icon and that you have seen the hint for newcomers. It also keeps copies of its own pages and the last station lists,
        so that the app opens without a connection. None of this is sent to us. To erase it, clear the site data for
        atlas-radio.com in your browser settings.
      </p>

      <h2>What our servers receive</h2>
      <p>
        The site is hosted on Cloudflare. As with any website, Cloudflare processes the technical details of each request,
        such as your IP address, browser type and the page you asked for, in order to deliver the site and protect it from
        abuse. See the <Out href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</Out>.
      </p>
      <p>
        While a station plays, your browser regularly asks our own service at atlas-radio.com which song is on. That request
        contains the station&rsquo;s name and stream address, and nothing that identifies you. Our service then asks the
        station and public music catalogs (Apple&rsquo;s iTunes Search and MusicBrainz) on your behalf, without passing on
        your IP address. We do not keep a record of who listened to what.
      </p>

      <h2>Other services your browser contacts</h2>
      <ul>
        <li>
          <strong>Radio stations.</strong> Audio comes directly from the broadcaster&rsquo;s server, and station logos from
          the station&rsquo;s website. They receive your IP address and browser type, and their own privacy policies apply.
        </li>
        <li>
          <strong>Radio Browser.</strong> When you search, load more stations or press play, your browser contacts the Radio
          Browser directory. Pressing play adds one to that station&rsquo;s public click count.
        </li>
        <li>
          <strong>Cover art.</strong> Album covers load from Apple or the Cover Art Archive when a song is recognized.
          If our service finds no cover, your browser asks Apple&rsquo;s iTunes Search for one. Apple then receives the name
          of the song and, as with any request, your IP address.
        </li>
        <li>
          <strong>Visitor statistics.</strong> Cloudflare may add a small script to a page that counts the visit and measures
          how fast the page loads. According to Cloudflare, it does{" "}
          <Out href="https://developers.cloudflare.com/web-analytics/about/">not collect or use personal data</Out>.
        </li>
        <li>
          <strong>Live captions.</strong> If you turn captions on, your browser may send the station&rsquo;s audio to its own
          speech service, run by Google or Microsoft. The player asks for your permission first. It never uses your
          microphone.
        </li>
        <li>
          <strong>Links.</strong> Links to Spotify, YouTube, Shazam and station websites take you to services with their own
          policies.
        </li>
      </ul>

      <h2 id="advertising">Advertising and cookies</h2>
      <p>We use Google AdSense, or are preparing to use it, to show advertising that pays for the site. This means:</p>
      <ul>
        <li>
          Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or to
          other websites.
        </li>
        <li>
          Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to
          this site and other sites on the internet.
        </li>
        <li>
          Google and its partners may also use web beacons, IP addresses or other identifiers to measure ads, limit how often
          you see one, and detect fraud.
        </li>
      </ul>
      <p>
        Google explains this in detail in{" "}
        <Out href="https://policies.google.com/technologies/partner-sites">
          How Google uses information from sites or apps that use our services
        </Out>
        .
      </p>

      <h3>How to opt out</h3>
      <ul>
        <li>
          Turn off personalized advertising from Google in{" "}
          <Out href="https://myadcenter.google.com/">Google&rsquo;s Ads Settings</Out>.
        </li>
        <li>
          Opt out of personalized advertising by other participating vendors at{" "}
          <Out href="https://optout.aboutads.info/">aboutads.info</Out>, or at{" "}
          <Out href="https://www.youronlinechoices.eu/">youronlinechoices.eu</Out> in Europe.
        </li>
        <li>Block or delete cookies in your browser. The player and your favorites keep working without them.</li>
      </ul>
      <p>
        Opting out does not remove ads. The ads you see will be based on the page you are on instead of your interests.
      </p>

      <h3>Consent in the EEA, the UK and Switzerland</h3>
      <p>
        If you visit from the European Economic Area, the United Kingdom or Switzerland, Google&rsquo;s consent message asks
        for your choice before personalized ads are shown. You can change your mind at any time with the &ldquo;Cookie
        consent&rdquo; link, which appears at the bottom of every page wherever that message is active.
      </p>

      <h2>Affiliate links</h2>
      <p>
        If we ever link to a product or service that pays us a commission, the link will be marked as an affiliate or partner
        link. The company behind it may set a cookie to recognize that you came from us.
      </p>

      <h2>Email</h2>
      <p>
        If you write to us, we receive your address and whatever you include in the message. We use it to answer you and to
        deal with your request, and not for marketing.
      </p>

      <h2>Children</h2>
      <p>
        Atlas Radio is meant for a general audience and is not directed at children under 13. We do not knowingly collect
        personal information from children. We do not control what live stations broadcast.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, the law may give you the right to see, correct or delete personal data that a company
        holds about you, or to object to its use. We hold almost none: usually only emails you have sent us. Write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will deal with your request. You can also complain to
        your local data protection authority.
      </p>

      <h2>Changes</h2>
      <p>
        When this policy changes, the new version appears here with a new date. Related pages:{" "}
        <Link href="/terms">Terms of Service</Link> and <Link href="/dmca">Copyright and DMCA</Link>.
      </p>
    </TextPage>
  );
}
