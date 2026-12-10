import type { Metadata } from "next";
import { VorschauUebersicht } from "@/components/catalog/kollektion/Vorschauen";
import { fetchProjects } from "@/lib/catalog-api";
import { fetchKollektionen } from "@/lib/kollektion";
import { getRequestLocale } from "@/lib/locale";

/** Design preview A of the Kollektion overview: not linked, not indexed. */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Kollektion, Entwurf A",
  robots: { index: false, follow: false },
};

export default async function KollektionVorschauA() {
  const locale = await getRequestLocale();
  const data = await fetchKollektionen(locale, await fetchProjects());
  return <VorschauUebersicht data={data} locale={locale} variante="a" />;
}
