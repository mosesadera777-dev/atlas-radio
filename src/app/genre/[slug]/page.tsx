import { DirectoryEditorialNote } from "@/components/EditorialGuides";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Explorer from "@/components/Explorer";
import { SEO_GENRES, getGenreBySlug, SITE_URL } from "@/lib/seo";
export const dynamicParams = false;
export function generateStaticParams() { return SEO_GENRES.map((g) => ({ slug: g.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const genre = getGenreBySlug(slug);
  if (!genre) return {};
  const title = `Live ${genre.label} Radio Stations Online — Free Global Streaming | Atlas Radio`;
  const description = `Tune into the best live ${genre.label} radio stations from around the world on Atlas Radio. Instant, free browser streaming with zero sign-up required.`;
  const url = `${SITE_URL}/genre/${genre.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: "Atlas Radio", type: "website" }, twitter: { card: "summary_large_image", title, description } };
}
export default async function GenrePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const genre = getGenreBySlug(slug);
  if (!genre) notFound();
  return <Explorer initialTag={genre.tag} seoHeading={`${genre.emoji} Live ${genre.label} Radio Stations`} seoSubheading={`Stream live ${genre.label.toLowerCase()} radio stations from cities around the globe.`} />;
}
