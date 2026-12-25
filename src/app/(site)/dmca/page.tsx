import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";
import { CONTACT_EMAIL, PAGES_UPDATED } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Copyright, DMCA and Stream Attribution",
  description:
    "How Atlas Radio credits stations and artists, what we do and do not host, how to have a station or image removed, and what a DMCA takedown notice must contain.",
  path: "/dmca",
});

export default function DmcaPage() {
  return (
    <TextPage
      title="Copyright, DMCA and stream attribution"
      path="/dmca"
      lead="Broadcasts belong to the stations and artists who make them. This page explains how we credit them, and how to have something corrected or removed."
      updated={PAGES_UPDATED.dmca}
    >
      <h2>What we host, and what we don&rsquo;t</h2>
      <p>
        Atlas Radio lists stream addresses that broadcasters have published. When you press play, your browser connects to the
        station&rsquo;s own server. We do not store, record, convert or re-transmit audio, and we do not offer downloads or
        recordings. A stream that goes offline at the station goes offline here too.
      </p>
      <p>
        To show song titles, a service on our side briefly opens the stream, reads the short text label that the station
        sends with its audio, and discards the rest.
      </p>

      <h2>How stations and artists are credited</h2>
      <ul>
        <li>
          Every listing shows the station&rsquo;s own name. Where the station has a page here, that page also links to its official
          website, if we know of one.
        </li>
        <li>
          Names, logos and trademarks belong to their owners and are shown only to identify the station. Listing a station
          does not mean that it has endorsed Atlas Radio, or that we are affiliated with it.
        </li>
        <li>Song titles and artist names are shown as the station sends them.</li>
        <li>
          Album covers come from Apple&rsquo;s iTunes catalog, shown with a link to the song there, or from the Cover Art
          Archive.
        </li>
        <li>
          Station data comes from{" "}
          <a href="https://www.radio-browser.info" target="_blank" rel="noopener">
            Radio Browser
          </a>
          , whose database is in the public domain.
        </li>
      </ul>

      <h2>If you run a station and want a change</h2>
      <p>
        You do not need a legal notice. Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, if possible from an
        address at the station&rsquo;s own domain, and tell us which listing you mean and whether you want it corrected or
        removed. An entry that we take out stays out of our lists and our search. Because the listings come from Radio Browser,
        ask them to correct or remove it too, so that other apps follow.
      </p>

      <h2>Sending a copyright notice</h2>
      <p>
        If you believe that material on Atlas Radio infringes your copyright, send a notice to{" "}
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Copyright notice")}`}>{CONTACT_EMAIL}</a> with
        &ldquo;Copyright notice&rdquo; in the subject line. Following the United States Digital Millennium Copyright Act (17
        U.S.C. &sect; 512), it should contain:
      </p>
      <ol>
        <li>your physical or electronic signature, or that of someone authorized to act for the owner;</li>
        <li>a description of the copyrighted work that you say has been infringed;</li>
        <li>the address (URL) of the page and the material on it that you want removed;</li>
        <li>your name, postal address, telephone number and email address;</li>
        <li>
          a statement that you believe in good faith that the use is not authorized by the copyright owner, its agent or the
          law;
        </li>
        <li>
          a statement that the information in the notice is accurate and, under penalty of perjury, that you are the owner or
          are authorized to act for the owner.
        </li>
      </ol>
      <p>
        We review every complete notice and remove or disable access to the material promptly. Knowingly making a false claim
        can make you liable for damages.
      </p>

      <h2>Counter-notices</h2>
      <p>
        If your listing or content was removed and you believe that this was a mistake, reply with your contact details and
        signature, the material that was removed and where it appeared, and a statement under penalty of perjury that you
        believe in good faith that it was removed by mistake or misidentification. Include your consent to the jurisdiction of
        the courts where you live. We pass counter-notices on to the person who complained, and may restore the material if
        they do not take legal action.
      </p>

      <h2>Repeated infringement</h2>
      <p>
        We stop listing sources that repeatedly infringe copyright. For anything else, see the{" "}
        <Link href="/contact">contact page</Link> or the <Link href="/terms">Terms of Service</Link>.
      </p>
    </TextPage>
  );
}
