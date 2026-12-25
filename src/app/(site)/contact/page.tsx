import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Mail } from "lucide-react";
import TextPage from "@/components/site/TextPage";
import { CONTACT_EMAIL, PAGES_UPDATED, absoluteUrl } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

const description =
  "How to reach Atlas Radio about a broken stream, a missing or wrong station listing, a removal request, advertising, or a correction to a guide.";

export const metadata: Metadata = pageMetadata({ title: "Contact Atlas Radio", description, path: "/contact" });

const TOPICS = [
  {
    title: "A station doesn’t play, or its details are wrong",
    subject: "Station problem",
    body: "Tell us the station’s name and country, and what happened when you pressed play. Streams move often, and a report is the quickest way to get one fixed. You can also correct the entry yourself at Radio Browser, the open database our listings come from.",
  },
  {
    title: "You run a station",
    subject: "My station",
    body: "Send the stream address, your website, the languages you broadcast in and a link to your logo. We can correct your listing, add details to your station’s page, or remove it. Please write from an address at the station’s own domain if you can, so that we know it is you.",
  },
  {
    title: "A guide has a mistake",
    subject: "Correction",
    body: "Tell us which page and what is wrong, with a source if you have one. We fix factual errors as soon as we have checked them, and update the date on the page.",
  },
  {
    title: "Advertising and partnerships",
    subject: "Advertising",
    body: "Paid placements are always labeled as advertising. They do not change the order of the station lists or the content of the guides.",
  },
];

const mailto = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Atlas Radio: ${subject}`)}`;
const gmail = (subject: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(`Atlas Radio: ${subject}`)}`;

export default function ContactPage() {
  return (
    <TextPage
      title="Contact"
      path="/contact"
      lead="Messages go straight to the person who runs the site. Pick the subject that fits best, or write directly."
      updated={PAGES_UPDATED.contact}
      graph={[
        { "@type": "ContactPage", "@id": `${absoluteUrl("/contact")}#page`, url: absoluteUrl("/contact"), name: "Contact Atlas Radio", description },
      ]}
    >
      <p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="display !no-underline text-2xl hover:!underline sm:text-3xl">
          {CONTACT_EMAIL}
        </a>
      </p>

      {TOPICS.map((topic) => (
        <section key={topic.subject} className="border-t border-line pt-6">
          <h2 className="!mt-0 !text-xl">{topic.title}</h2>
          <p className="mt-2">{topic.body}</p>
          <p className="mt-4 flex flex-wrap gap-2">
            <a href={mailto(topic.subject)} className="key !no-underline">
              <Mail className="size-4" aria-hidden="true" /> Write an email
            </a>
            <a href={gmail(topic.subject)} target="_blank" rel="noopener noreferrer" className="key !no-underline">
              Write in Gmail <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </p>
        </section>
      ))}

      <section className="border-t border-line pt-6">
        <h2 className="!mt-0 !text-xl">Copyright and legal notices</h2>
        <p className="mt-2">
          If you own the rights to something on this site and want it removed, follow the steps on the{" "}
          <Link href="/dmca">Copyright and DMCA</Link> page. It lists what a notice needs to contain. Questions about your
          data are answered in the <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>
    </TextPage>
  );
}
