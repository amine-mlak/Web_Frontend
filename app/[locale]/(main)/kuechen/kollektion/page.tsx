import type { Metadata } from "next";
import { KollektionOverviewPage } from "@/components/catalog/KollektionPages";
import { fetchProjects } from "@/lib/catalog-api";
import { entryMetadata } from "@/lib/collection-entries";
import { fetchKollektionen, KOLLEKTION_PATH } from "@/lib/kollektion";
import { getRequestLocale } from "@/lib/locale";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const data = await fetchKollektionen(locale, []);
  return entryMetadata(data.title, data.text, KOLLEKTION_PATH, data.image);
}

export default async function KollektionPage() {
  const locale = await getRequestLocale();
  const projects = await fetchProjects();
  const data = await fetchKollektionen(locale, projects);
  return <KollektionOverviewPage data={data} locale={locale} />;
}
