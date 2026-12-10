import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VorschauSeite } from "@/components/catalog/kollektion/Vorschauen";
import { fetchProjects } from "@/lib/catalog-api";
import { fetchKollektionen } from "@/lib/kollektion";
import { getRequestLocale } from "@/lib/locale";

/** Design preview B of a Kollektion page (Pure, Pro, Premium): not linked, not indexed. */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Kollektion-Seite, Entwurf B",
  robots: { index: false, follow: false },
};

export default async function KollektionSeiteVorschauB({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const data = await fetchKollektionen(locale, await fetchProjects());
  const entry = data.entries.find((item) => item.slug === slug);
  if (!entry) notFound();
  return <VorschauSeite entry={entry} data={data} locale={locale} variante="b" />;
}
