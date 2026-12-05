import type { Metadata } from "next";
import CollectionHub from "@/components/catalog/CollectionHub";
import ProjectArchive from "@/components/catalog/ProjectArchive";
import { KollektionenAbschnitt, ReferenzenKopf } from "@/components/catalog/collections/ProjekteCollection";
import { collectionHubMetadata } from "@/lib/collection-hubs";
import { fetchProjects } from "@/lib/catalog-api";
import { getRequestLocale } from "@/lib/locale";
import { fetchHomeStart } from "@/lib/home-start";
import { projectArchive } from "@/lib/project-archive";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  return collectionHubMetadata("projekte");
}

export default async function ProjektePage() {
  const locale = await getRequestLocale();
  // The collections' own texts and photos are the ones of the start page strips (CMS "Kollektionen").
  const [projects, start] = await Promise.all([fetchProjects(), fetchHomeStart()]);
  // The first five kitchens name the page for search engines (list in the page's structured data).
  const featured = projects.slice(0, 5).map((project) => ({
    href: `/projekte/${project.slug}`,
    title: project.title,
    text: project.intro,
    image: project.image,
    srcSet: project.srcSet,
    alt: project.title,
    meta: [project.place, project.year].filter(Boolean).join(" · "),
  }));
  // Every reference kitchen with the chooser directly under the heading: all, style, colour, form, collection.
  // A choice is part of the address: /projekte?kollektion=pro, ?stil=landhaus, ?farbe=weiss, ?form=u-form.
  const archive = projectArchive(
    projects,
    locale,
    start.strips.map((strip) => ({ slug: strip.id, text: strip.text, image: strip.image })),
  );
  const collections = archive.groups.find((group) => group.param === "kollektion")?.filters.map((filter) => filter.slug) ?? [];

  // The page follows BEER's design "BEER Referenzen": head, chooser and kitchens, the three collections.
  return (
    <CollectionHub id="projekte" locale={locale} branches={featured.length > 0 ? featured : undefined}>
      <ReferenzenKopf locale={locale} count={archive.houses.length} />
      <ProjectArchive houses={archive.houses} groups={archive.groups} locale={locale} />
      <KollektionenAbschnitt locale={locale} withKitchens={collections} />
    </CollectionHub>
  );
}
