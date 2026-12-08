import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KollektionEntryPage } from "@/components/catalog/KollektionPages";
import { fetchProjects } from "@/lib/catalog-api";
import { entryMetadata } from "@/lib/collection-entries";
import { fetchKollektionen, kollektionPageHref } from "@/lib/kollektion";
import { getRequestLocale } from "@/lib/locale";
import { KOLLEKTIONEN } from "@/lib/project-archive";

export const revalidate = 120;
export const dynamicParams = true;

export async function generateStaticParams() {
  return KOLLEKTIONEN.items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const data = await fetchKollektionen(locale, []);
  const entry = data.entries.find((item) => item.slug === slug);
  if (!entry) {
    return { title: "Kollektion | BEER Küchenmanufaktur" };
  }
  return entryMetadata(entry.title, entry.text, kollektionPageHref(entry.slug), entry.image);
}

export default async function KollektionEntryRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const projects = await fetchProjects();
  const data = await fetchKollektionen(locale, projects);
  const entry = data.entries.find((item) => item.slug === slug);
  if (!entry) {
    notFound();
  }
  return <KollektionEntryPage entry={entry} data={data} locale={locale} />;
}
