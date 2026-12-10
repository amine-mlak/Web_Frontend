import type { Metadata } from "next";
import { VorschauUebersicht } from "@/components/catalog/kollektion/Vorschauen";
import { fetchProjects } from "@/lib/catalog-api";
import { fetchKollektionen } from "@/lib/kollektion";
import { getRequestLocale } from "@/lib/locale";

/** Design preview B of the Kollektion overview: not linked, not indexed. */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Kollektion, Entwurf B",
  robots: { index: false, follow: false },
};

export default async function KollektionVorschauB() {
  const locale = await getRequestLocale();
  const data = await fetchKollektionen(locale, await fetchProjects());
  return <VorschauUebersicht data={data} locale={locale} variante="b" />;
}
