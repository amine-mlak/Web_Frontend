import type { Metadata } from "next";
import CollectionHub from "@/components/catalog/CollectionHub";
import ProjectArchive from "@/components/catalog/ProjectArchive";
import { collectionHubMetadata } from "@/lib/collection-hubs";
import { fetchProjects } from "@/lib/catalog-api";
import { getRequestLocale } from "@/lib/locale";
import { projectArchive } from "@/lib/project-archive";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  return collectionHubMetadata("projekte");
}

export default async function ProjektePage() {
  const locale = await getRequestLocale();
  const projects = await fetchProjects();
  // The newest kitchen is the photo behind the heading; the first five name the page for search engines.
  const featured = projects.slice(0, 5).map((project) => ({
    href: `/projekte/${project.slug}`,
    title: project.title,
    text: project.intro,
    image: project.image,
    srcSet: project.srcSet,
    alt: project.title,
    meta: [project.place, project.year].filter(Boolean).join(" · "),
  }));
  // Every reference kitchen, with the chooser directly under the heading: all, style, colour, form, collection.
  // A choice is part of the address: /projekte?kollektion=pro, ?stil=landhaus, ?farbe=weiss, ?form=u-form.
  const archive = projectArchive(projects, locale);

  return (
    <CollectionHub id="projekte" locale={locale} branches={featured.length > 0 ? featured : undefined}>
      <ProjectArchive houses={archive.houses} groups={archive.groups} locale={locale} />
    </CollectionHub>
  );
}
