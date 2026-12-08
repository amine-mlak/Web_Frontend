import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KitchenClusterView from "@/components/catalog/KitchenClusterView";
import {
  isKitchenCluster,
  KITCHEN_CLUSTERS,
  topicsInCluster,
} from "@/lib/catalog";
import { fetchKitchenTopics, fetchProjects, fetchSitePage } from "@/lib/catalog-api";
import { clusterMetadata } from "@/lib/collection-clusters";
import { startColourChoices } from "@/lib/home-colours";
import { getRequestLocale } from "@/lib/locale";
import { fetchHomeCms } from "@/lib/strapi";

export const revalidate = 120;
export const dynamicParams = true;

export async function generateStaticParams() {
  return KITCHEN_CLUSTERS.map((cluster) => ({ cluster: cluster.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  if (!isKitchenCluster(cluster)) {
    return { title: "Küchen | BEER Küchenmanufaktur" };
  }
  return clusterMetadata(cluster);
}

export default async function KitchenClusterPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  if (!isKitchenCluster(cluster)) {
    notFound();
  }
  const meta = KITCHEN_CLUSTERS.find((item) => item.slug === cluster);
  if (!meta) {
    notFound();
  }
  const [locale, topics, projects, page] = await Promise.all([
    getRequestLocale(),
    fetchKitchenTopics(),
    fetchProjects(),
    fetchSitePage(cluster),
  ]);
  const inCluster = topicsInCluster(topics, cluster);
  // Küchenfarben opens on the four colours of the start page.
  const colourChoices = cluster === "farben" ? startColourChoices(await fetchHomeCms(), topics, projects) : [];

  return (
    <KitchenClusterView
      cluster={meta}
      topics={inCluster}
      // All projects: the cluster page puts its own kitchens first.
      projects={projects}
      locale={locale}
      page={page}
      colourChoices={colourChoices}
    />
  );
}
