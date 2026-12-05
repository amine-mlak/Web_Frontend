import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SiteHeader from "@/components/SiteHeader";
import ProjectArchive from "@/components/catalog/ProjectArchive";
import { KollektionenAbschnitt, ReferenzenAbschluss, ReferenzenKopf } from "@/components/catalog/collections/ProjekteCollection";
import { getAnnouncement } from "@/lib/announcement";
import { fetchProjects } from "@/lib/catalog-api";
import { getRequestLocale } from "@/lib/locale";
import { fetchHomeStart } from "@/lib/home-start";
import { projectArchive } from "@/lib/project-archive";

/**
 * Preview only, not linked anywhere: the reference list of /projekte with the second look of
 * the chooser on phones (variant B: one bar that opens a sheet from the bottom of the screen).
 * Same kitchens, same choices, same addresses (?kollektion=pro …), which stay on this page.
 * /projekte keeps variant A until BEER has picked one. Header and footer are the site's own.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Vorschau: Referenzen, Auswahl Variante B",
  robots: { index: false, follow: false },
};

const PATH = "/beispiel/referenzen-auswahl";

export default async function ReferenzenAuswahlVorschau() {
  const locale = await getRequestLocale();
  const [announcement, projects, start] = await Promise.all([getAnnouncement(locale), fetchProjects(), fetchHomeStart()]);
  const archive = projectArchive(
    projects,
    locale,
    start.strips.map((strip) => ({ slug: strip.id, text: strip.text, image: strip.image })),
  );
  const collections = archive.groups.find((group) => group.param === "kollektion")?.filters.map((filter) => filter.slug) ?? [];

  return (
    <>
      <SiteHeader top={announcement ? <AnnouncementBar announcement={announcement} /> : undefined}>
        <Header />
      </SiteHeader>
      <main className="bg-paper">
        <ReferenzenKopf locale={locale} count={archive.houses.length} />
        <ProjectArchive houses={archive.houses} groups={archive.groups} locale={locale} chooser="b" />
        <KollektionenAbschnitt locale={locale} withKitchens={collections} base={PATH} />
        <ReferenzenAbschluss locale={locale} />
      </main>
      <Footer />
    </>
  );
}
