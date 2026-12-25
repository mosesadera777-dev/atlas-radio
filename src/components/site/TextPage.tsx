import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { formatDate } from "@/lib/format";
import { breadcrumbList, type JsonLdNode } from "@/lib/jsonld";

/** Layout for pages that are mostly text: about, contact and the policies. */
export default function TextPage({
  title,
  path,
  lead,
  updated,
  graph = [],
  children,
}: {
  title: string;
  path: string;
  lead: string;
  updated: string;
  graph?: JsonLdNode[];
  children: React.ReactNode;
}) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd graph={[breadcrumbList(crumbs), ...graph]} />
      <Breadcrumbs crumbs={crumbs} />
      <header className="mt-6 max-w-3xl border-b border-line pb-8">
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{lead}</p>
        <p className="mt-4 text-sm text-muted">
          Last updated <time dateTime={updated}>{formatDate(updated)}</time>
        </p>
      </header>
      <div className="prose-atlas mt-8">{children}</div>
    </div>
  );
}
