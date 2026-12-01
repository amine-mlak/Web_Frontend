import catalog from "@/lib/catalog-data.json";
import {
  enrichProjectBody,
  projectGalleryFor,
} from "@/lib/project-photos";
import type { CmsSeo } from "@/lib/cms-seo";
import type { PageBlocks } from "@/lib/page-blocks";
import type { ProjectBlocks } from "@/lib/project-blocks";
import type { FaqContent } from "@/lib/strapi";

export type KitchenClusterSlug =
  | "formen"
  | "stile"
  | "farben"
  | "inseln"
  | "besondere";

export type KitchenCluster = {
  slug: KitchenClusterSlug;
  name: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
};

export type KitchenTopic = {
  slug: string;
  cluster: KitchenClusterSlug;
  name: string;
  hex: string;
  image: string;
  intro: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seitentitel?: string;
  betonung?: string;
  aussage?: string;
  hinweis?: string;
  zitat?: string;
  zitatQuelle?: string;
  schlussTitel?: string;
  schlussText?: string;
  seoTitle?: string;
  seoDescription?: string;
  seo?: CmsSeo;
  contentLocale?: string;
  updatedAt?: string;
  stichworte?: { wert: string; zeile: string }[];
  punkte?: PagePoint[];
  /** The page blocks from the Küchen collections (Formen, Stile, Farben, Inseln, Besondere). */
  blocks?: PageBlocks;
};

export function cmsValue(
  locale: string,
  item: { contentLocale?: string } | null | undefined,
  value?: string,
) {
  if (!item || !value?.trim()) {
    return "";
  }
  if (item.contentLocale && item.contentLocale !== locale) {
    return "";
  }
  return value;
}

/** A point of a page: title and text, optionally with a photo, a detail photo and a link (CMS "Punkt"). */
export type PagePoint = {
  titel: string;
  text: string;
  bild?: { src: string; srcSet?: string; alt: string };
  detailbild?: { src: string; srcSet?: string; alt: string };
  linkText?: string;
  linkZiel?: string;
};

export type CmsPageFields = {
  contentLocale?: string;
  seitentitel?: string;
  betonung?: string;
  aussage?: string;
  hinweis?: string;
  zitat?: string;
  zitatQuelle?: string;
  schlussTitel?: string;
  schlussText?: string;
  stichworte?: { wert: string; zeile: string }[];
  punkte?: PagePoint[];
  /** The CMS "SEO" component: written for search results, may differ from the intro. */
  seoTitle?: string;
  seoDescription?: string;
  /** The whole SEO block: title, description, share photo, noindex, canonical. */
  seo?: CmsSeo;
  /** Last change in the CMS. */
  updatedAt?: string;
};

export type CatalogSpec = { label: string; value: string };

export type ProjectFrame = {
  src: string;
  srcSet?: string;
  alt: string;
  /** Taller than wide. */
  portrait?: boolean;
};

export type Project = {
  slug: string;
  title: string;
  place: string;
  year: string;
  intro: string;
  body: string;
  image: string;
  srcSet?: string;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
  seo?: CmsSeo;
  updatedAt?: string;
  /** The language of the CMS entry the project was read from. */
  contentLocale?: string;
  /** The page blocks from the CMS, once the project has been moved into them. */
  blocks?: ProjectBlocks;
  /** BEER Collection the kitchen belongs to (Pure, Pro or Premium), once it is picked in the CMS. */
  kollektion?: { slug: string; name: string; line: string; text: string };
  /** Who planned the kitchen: an entry of the CMS collection Team. */
  designer?: { name: string; role: string };
  /** The reference page's own texts; the page falls back to the sections while they are empty. */
  aufgabeTitel?: string;
  aufgabe?: string;
  loesungTitel?: string;
  loesung?: string;
  besonderheiten?: string[];
  stimme?: string;
  stimmeVon?: string;
  /** The Titelfoto's description from the media library, shown under it on the reference page. */
  imageAlt?: string;
  /** The field "Bildergalerie": every photo after the Titelfoto, in order. Empty until a kitchen is moved. */
  bildergalerie?: ProjectFrame[];
  gallery: ProjectFrame[];
  topics: KitchenTopic[];
  brands: Brand[];
  materials: Material[];
  appliances: Appliance[];
  regions: Region[];
  specs: CatalogSpec[];
};

export type Brand = {
  slug: string;
  name: string;
  image: string;
  srcSet?: string;
  /** The photo's description and its credit line ("Foto: Miele") from the media library. */
  imageAlt?: string;
  imageCredit?: string;
  intro: string;
  body: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
} & CmsPageFields;

export type ApplianceKind = "kochen" | "backen" | "kaelte" | "spuelen" | "extra";

export type Appliance = {
  slug: string;
  kind: ApplianceKind;
  name: string;
  image: string;
  srcSet?: string;
  intro: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
} & CmsPageFields;

export type Furniture = {
  slug: string;
  kind: string;
  name: string;
  image: string;
  srcSet?: string;
  intro: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
} & CmsPageFields;

export type Region = {
  slug: string;
  name: string;
  intro: string;
  image?: string;
  /** What the image shows, as written in the media library. */
  imageAlt?: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
} & CmsPageFields;

export type MaterialKind = "front" | "worktop" | "interior";

export type Material = {
  slug: string;
  kind: MaterialKind;
  name: string;
  image: string;
  srcSet?: string;
  intro: string;
  order: number;
  ueberschrift?: string;
  lesetext?: string;
  seoTitle?: string;
  seoDescription?: string;
} & CmsPageFields;

export type ArticleCategory = { slug: string; name: string };

/** One block of an article body, in the order the editor placed them. */
export type ArticleBlock =
  | { kind: "text"; body: string }
  | { kind: "quote"; body: string; by?: string }
  | { kind: "image"; src: string; srcSet?: string; alt: string };

export type Article = {
  slug: string;
  title: string;
  description: string;
  body: string;
  image: string;
  srcSet?: string;
  category?: ArticleCategory;
  blocks?: ArticleBlock[];
  seo?: CmsSeo;
  contentLocale?: string;
  publishedAt?: string;
  updatedAt?: string;
  /** True when the date is the original one ("Erschienen am"); the CMS update time then says nothing. */
  originalDate?: boolean;
  /** An upright cover (poster, portrait): shown whole on the article, cropped from the top on cards. */
  portrait?: boolean;
};

export const PRESS_CATEGORY_SLUG = "presse";

export function isPressArticle(item: Article) {
  return item.category?.slug === PRESS_CATEGORY_SLUG;
}

export function articleHref(item: Article) {
  return isPressArticle(item) ? `/presse/${item.slug}` : `/ratgeber/${item.slug}`;
}

export type SitePage = {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  body: string;
  image: string;
  srcSet?: string;
  /** The photo's description and its credit line from the media library. */
  imageAlt?: string;
  imageCredit?: string;
  ctaLabel: string;
  ctaUrl: string;
  faq: FaqContent | null;
  updatedAt?: string;
} & CmsPageFields;

export const KITCHEN_CLUSTERS: KitchenCluster[] = catalog.clusters.map(
  (cluster) => ({
    ...cluster,
    slug: cluster.slug as KitchenClusterSlug,
  }),
);

export const APPLIANCE_KINDS: { slug: ApplianceKind; name: string }[] = [
  { slug: "kochen", name: "Kochen" },
  { slug: "backen", name: "Backen & Dämpfen" },
  { slug: "kaelte", name: "Kälte" },
  { slug: "spuelen", name: "Spülen" },
  { slug: "extra", name: "Extra" },
];

export const MATERIAL_KINDS: { slug: MaterialKind; name: string }[] = [
  { slug: "front", name: "Fronten" },
  { slug: "worktop", name: "Arbeitsplatten" },
  { slug: "interior", name: "Innenleben" },
];

const topicRecords: KitchenTopic[] = catalog.topics.map((topic) => ({
  ...topic,
  cluster: topic.cluster as KitchenClusterSlug,
}));

const topicBySlug = new Map(topicRecords.map((topic) => [topic.slug, topic]));

export const FALLBACK_BRANDS: Brand[] = catalog.brands.map((item) => ({
  ...item,
  body: item.body,
}));

export const FALLBACK_APPLIANCES: Appliance[] = catalog.appliances.map(
  (item) => ({
    ...item,
    kind: item.kind as ApplianceKind,
  }),
);

export const FALLBACK_FURNITURE: Furniture[] = catalog.furniture;

export const FALLBACK_REGIONS: Region[] = catalog.regions.map((item) => ({
  ...item,
  image: "/kitchens/stile-modern.jpg",
}));

export const FALLBACK_MATERIALS: Material[] = catalog.materials.map((item) => ({
  ...item,
  kind: item.kind as MaterialKind,
}));

export const FALLBACK_CATEGORIES: ArticleCategory[] = catalog.categories;

export const FALLBACK_ARTICLES: Article[] = catalog.articles.map((item) => ({
  ...item,
  category: FALLBACK_CATEGORIES.find((category) => category.slug === item.category),
}));

export const FALLBACK_PAGES: SitePage[] = catalog.pages.map((page) => ({
  ...page,
  faq: null,
}));

const brandBySlug = new Map(FALLBACK_BRANDS.map((item) => [item.slug, item]));
const applianceBySlug = new Map(
  FALLBACK_APPLIANCES.map((item) => [item.slug, item]),
);
const materialBySlug = new Map(
  FALLBACK_MATERIALS.map((item) => [item.slug, item]),
);
const regionBySlug = new Map(FALLBACK_REGIONS.map((item) => [item.slug, item]));

export const FALLBACK_TOPICS: KitchenTopic[] = topicRecords;

export const FALLBACK_PROJECTS: Project[] = catalog.projects.map((item) => ({
  slug: item.slug,
  title: item.title,
  place: item.place,
  year: item.year,
  intro: item.intro,
  body: enrichProjectBody(item.slug, item.body),
  image: item.image,
  topics: item.topics
    .map((slug) => topicBySlug.get(slug))
    .filter((topic): topic is KitchenTopic => Boolean(topic)),
  brands: item.brands
    .map((slug) => brandBySlug.get(slug))
    .filter((brand): brand is Brand => Boolean(brand)),
  materials: item.materials
    .map((slug) => materialBySlug.get(slug))
    .filter((material): material is Material => Boolean(material)),
  appliances: item.appliances
    .map((slug) => applianceBySlug.get(slug))
    .filter((appliance): appliance is Appliance => Boolean(appliance)),
  regions: item.regions
    .map((slug) => regionBySlug.get(slug))
    .filter((region): region is Region => Boolean(region)),
  specs: item.specs,
  gallery: projectGalleryFor(item.slug, []),
}));

export function isKitchenCluster(value: string): value is KitchenClusterSlug {
  return KITCHEN_CLUSTERS.some((cluster) => cluster.slug === value);
}

export function topicsInCluster(
  topics: KitchenTopic[],
  cluster: KitchenClusterSlug,
) {
  return topics
    .filter((topic) => topic.cluster === cluster)
    .sort((left, right) => left.order - right.order);
}

export function projectsForTopic(projects: Project[], topicSlug: string) {
  return projects.filter((project) =>
    project.topics.some((topic) => topic.slug === topicSlug),
  );
}

export function projectsForBrand(projects: Project[], brandSlug: string) {
  return projects.filter((project) =>
    project.brands.some((brand) => brand.slug === brandSlug),
  );
}

export function projectsForRegion(projects: Project[], regionSlug: string) {
  return projects.filter((project) =>
    project.regions.some((region) => region.slug === regionSlug),
  );
}

export function projectsForMaterial(projects: Project[], materialSlug: string) {
  return projects.filter((project) =>
    project.materials.some((material) => material.slug === materialSlug),
  );
}

export function projectsForAppliance(
  projects: Project[],
  applianceSlug: string,
) {
  return projects.filter((project) =>
    project.appliances.some((appliance) => appliance.slug === applianceSlug),
  );
}

export function findBySlug<T extends { slug: string }>(
  items: T[],
  slug: string,
) {
  return items.find((item) => item.slug === slug);
}

export function projectHref(slug: string) {
  return `/projekte/${slug}`;
}
