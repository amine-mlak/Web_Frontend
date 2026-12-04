import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReferenzSeite, { kuechenformWort } from "@/components/catalog/ReferenzSeite";
import { projectBlocks, similarProjects } from "@/lib/project-blocks";
import { findBySlug, type Project } from "@/lib/catalog";
import { fetchProjects } from "@/lib/catalog-api";
import { seoFor } from "@/lib/cms-seo";
import { fetchTeamMembers } from "@/lib/team-members";
import { getRequestLocale } from "@/lib/locale";
import { brandedTitle, pageMetadata } from "@/lib/seo";

export const revalidate = 120;
export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await fetchProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = findBySlug(await fetchProjects(), slug);
  if (!project) {
    return { title: "Referenz | BEER Küchenmanufaktur" };
  }
  return pageMetadata({
    title: brandedTitle(project.title),
    description: project.intro,
    path: `/projekte/${project.slug}`,
    image: project.image,
    cms: seoFor(await getRequestLocale(), project),
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const [projects, team] = await Promise.all([fetchProjects(), fetchTeamMembers(locale)]);
  const project = findBySlug(projects, slug);
  if (!project) {
    notFound();
  }

  const blocks = projectBlocks(project, projects, locale === "en" ? "en" : "de");
  // Three kitchens picked in the CMS; else, as in the template ("Weitere Küchen mit Kochinsel"),
  // the closest kitchens of the same form first, topped up with the closest of all.
  const picked = blocks.source === "cms" ? blocks.similar : [];
  let others = picked.map((item) => findBySlug(projects, item)).filter((item): item is Project => Boolean(item));
  if (!others.length) {
    const word = kuechenformWort(project);
    const sameForm = word ? projects.filter((item) => item.slug !== project.slug && kuechenformWort(item) === word) : [];
    const seen = new Set<string>();
    others = [...similarProjects(project, sameForm), ...similarProjects(project, projects)]
      .filter((item) => !seen.has(item.slug) && Boolean(seen.add(item.slug)))
      .slice(0, 3);
  }

  return <ReferenzSeite project={project} blocks={blocks} others={others} team={team} locale={locale} />;
}
