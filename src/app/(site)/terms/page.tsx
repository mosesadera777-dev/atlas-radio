import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";
import { CONTACT_EMAIL, PAGES_UPDATED } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The rules for using Atlas Radio: what the service is, how you may use the player and embed code, who is responsible for broadcasts, and what we are liable for.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <TextPage
      title="Terms of Service"
      path="/terms"
      lead="These terms apply when you use atlas-radio.com or an Atlas Radio player on another website. By using the site you agree to them. If you don’t agree, please don’t use the site."
      updated={PAGES_UPDATED.terms}
    >
      <h2>1. What Atlas Radio is</h2>
      <p>
        Atlas Radio is a directory of live radio streams that their broadcasters have made publicly available on the
        internet, with a player that connects your device to them. We do not produce, host, record or re-transmit the
        broadcasts. Atlas Radio is free, and no account is needed.
      </p>

      <h2>2. Using the site</h2>
      <p>You may use the site for personal listening, and you may link to any page. Please do not:</p>
      <ul>
        <li>use the site for anything unlawful, or in a way that infringes someone else&rsquo;s rights;</li>
        <li>record, copy or redistribute broadcasts unless the rights holder or the law allows it;</li>
        <li>
          overload the site or its services, send automated requests to the song-title service outside the normal player, or
          try to get around its security;
        </li>
        <li>copy a substantial part of our written guides or present them as your own.</li>
      </ul>

      <h2>3. The embedded player</h2>
      <p>
        You may place the embeddable player on your own website, free of charge, using the code shown on station cards.
        Please leave the link to Atlas Radio in place, do not cover the player with other elements, and do not use it on
        pages with unlawful content. The right to play a station in public, for example in a shop or restaurant, is a matter
        between you, the station and your local rights organizations.
      </p>

      <h2>4. Broadcast content</h2>
      <p>
        Each station is responsible for what it broadcasts. A listing is not an endorsement, and opinions heard on air are
        those of the broadcaster. Live radio can include strong language, advertising and political opinion. A station may
        change its programs, limit listening to some countries, or stop streaming at any time.
      </p>

      <h2>5. Intellectual property</h2>
      <p>
        Station names, logos, programs and music belong to their owners. They appear here only to identify the stations.
        The Atlas Radio name, logo, design and written guides belong to Atlas Radio. If you believe that something on the
        site infringes your copyright, see the <Link href="/dmca">Copyright and DMCA</Link> page.
      </p>

      <h2>6. Directory information</h2>
      <p>
        Listings come from the open Radio Browser database, which volunteers maintain, and song titles come from the stations
        themselves. We check and tidy this information, but we cannot promise that it is complete, correct or current. The
        guides are for general interest. Do not rely on the site for emergency information, on the alarm for anything
        important, or on captions for an accurate transcript.
      </p>

      <h2>7. Advertising and outside links</h2>
      <p>
        The site may show advertising and may contain links to other websites. We do not control those websites and are not
        responsible for their content or for anything you buy from them. The{" "}
        <Link href="/privacy#advertising">Privacy Policy</Link> explains how advertising cookies are used.
      </p>

      <h2>8. No warranty</h2>
      <p>
        Atlas Radio is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. As far as the law allows, we give no
        warranties of any kind, including that the site will be uninterrupted, secure or free of errors, or that a particular
        station will be available.
      </p>

      <h2>9. Limit of liability</h2>
      <p>
        As far as the law allows, Atlas Radio and the people who run it are not liable for indirect or consequential losses,
        for loss of data or profit, or for mobile data charges that result from using the site. Streaming uses data: at 128
        kbps, about 58 megabytes an hour. Nothing in these terms limits liability that cannot be limited by law, or takes away
        rights you have as a consumer where you live.
      </p>

      <h2>10. Changes and ending access</h2>
      <p>
        We may change or stop any part of the site, and may block access for anyone who breaks these terms. If we change the
        terms, the new version appears here with a new date. Using the site after that means you accept the change. If one
        part of these terms turns out to be invalid, the rest still applies.
      </p>

      <h2>11. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or use the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </TextPage>
  );
}
