import { DirectoryEditorialNote } from "@/components/EditorialGuides";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Explorer from "@/components/Explorer";
import { SEO_COUNTRIES, getCountryBySlug, SITE_URL } from "@/lib/seo";
export const dynamicParams = false;
export function generateStaticParams() { return SEO_COUNTRIES.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const country = getCountryBySlug(slug);
  if (!country) return {};
  const title = `Listen to Live ${country.name} Radio Stations Online | Atlas Radio`;
  const description = `Stream live FM, AM, and online radio stations from ${country.name} for free on Atlas Radio. Discover local music, news, talk, and sports broadcasts in real time.`;
  const url = `${SITE_URL}/country/${country.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: "Atlas Radio", type: "website" }, twitter: { card: "summary_large_image", title, description } };
}
export default async function CountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const country = getCountryBySlug(slug);
  if (!country) notFound();
  return <Explorer initialCountry={country.code} seoHeading={`Live Radio Stations in ${country.name}`} seoSubheading={`Listen free to live FM, AM, and internet radio broadcasts streaming from ${country.name}.`} />;
}
