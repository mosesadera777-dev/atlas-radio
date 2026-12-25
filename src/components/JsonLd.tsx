import type { JsonLdNode } from "@/lib/jsonld";

/** Structured data, rendered on the server. "<" is escaped so that no station name can close the script tag. */
export default function JsonLd({ graph }: { graph: JsonLdNode[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
