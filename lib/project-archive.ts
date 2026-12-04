import type { KitchenClusterSlug, Project } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";

export type ArchiveHouse = {
  href: string;
  title: string;
  image: string;
  srcSet?: string;
  /** The place when it is a real one, then what the kitchen is, in two or three words. */
  meta: string;
  /** What the kitchen shows, as "row:slug" ("stil:landhaus", "kollektion:pro"); the choices match on them. */
  tags: string[];
};

export type ArchiveFilter = { slug: string; label: string; count: number };
/** One row of choices. `param` is its name in the address: /projekte?kollektion=pro. */
export type ArchiveGroup = { param: string; label: string; filters: ArchiveFilter[] };

/** The rows of the chooser, in BEER's order and wording. Islands are a question of layout, so they sit with the forms. */
const GROUPS: { param: string; clusters: KitchenClusterSlug[]; de: string; en: string }[] = [
  { param: "stil", clusters: ["stile"], de: "Küchenstil", en: "Kitchen style" },
  { param: "farbe", clusters: ["farben"], de: "Küchenfarbe", en: "Kitchen colour" },
  { param: "form", clusters: ["formen", "inseln"], de: "Küchenform", en: "Kitchen layout" },
];
/** The last row: the BEER Kollektion of the kitchen, in this order. One without kitchens is left out. */
const KOLLEKTION = { param: "kollektion", de: "Kollektion", en: "Collection", order: ["pure", "pro", "premium"] };
const PARAM_OF = new Map(GROUPS.flatMap((group) => group.clusters.map((cluster) => [cluster, group.param] as const)));

/** One or two words per theme: "Landhaus" reads better in a row of choices than "Landhausküchen". */
const SHORT: Record<string, { de: string; en: string }> = {
  landhaus: { de: "Landhaus", en: "Country" },
  holz: { de: "Holz", en: "Wood" },
  modern: { de: "Modern", en: "Modern" },
  design: { de: "Design", en: "Design" },
  purist: { de: "Puristisch", en: "Purist" },
  weiss: { de: "Weiß", en: "White" },
  schwarz: { de: "Schwarz", en: "Black" },
  grau: { de: "Grau", en: "Grey" },
  salbei: { de: "Salbei", en: "Sage" },
  "u-form": { de: "U-Form", en: "U-shape" },
  "l-form": { de: "L-Form", en: "L-shape" },
  zeile: { de: "Zeile", en: "Single line" },
  kochinsel: { de: "Kochinsel", en: "Cooking island" },
  essinsel: { de: "Insel mit Sitzplatz", en: "Island with seating" },
  arbeitsinsel: { de: "Arbeitsinsel", en: "Work island" },
  grifflos: { de: "Grifflos", en: "Handleless" },
  raumhoch: { de: "Raumhoch", en: "Floor to ceiling" },
  outdoor: { de: "Outdoor", en: "Outdoor" },
};

/** Every BEER kitchen is made to measure, so the theme tells nothing apart. */
const SKIP = new Set(["nach-mass"]);
/** A choice with one or two kitchens behind it is not worth a place in the row. */
const MIN_HOUSES = 3;
/** "Raum München" stands on most projects and names no place. */
const NO_PLACE = /^(Raum\s|Munich area|Greater Munich)/i;

const CLUSTER_ORDER: KitchenClusterSlug[] = ["stile", "farben", "formen", "inseln", "besondere"];

/** Every reference kitchen with a photo, and the rows of choices that lead through them. */
export function projectArchive(projects: Project[], locale: Locale) {
  const lang = locale === "en" ? "en" : "de";
  const label = (slug: string, name: string) => SHORT[slug]?.[lang] ?? name;

  const houses: ArchiveHouse[] = projects
    .filter((project) => project.image)
    .map((project) => {
      const topics = project.topics
        .filter((topic) => !SKIP.has(topic.slug))
        .sort((a, b) => CLUSTER_ORDER.indexOf(a.cluster) - CLUSTER_ORDER.indexOf(b.cluster));
      const place = project.place && !NO_PLACE.test(project.place) ? project.place : "";
      const words = topics.map((topic) => label(topic.slug, topic.name)).slice(0, place ? 2 : 3);
      return {
        href: `/projekte/${project.slug}`,
        title: project.title,
        image: project.image,
        srcSet: project.srcSet,
        meta: [place, ...words].filter(Boolean).join(" · "),
        tags: [
          ...topics.flatMap((topic) => {
            const param = PARAM_OF.get(topic.cluster);
            return param ? [`${param}:${topic.slug}`] : [];
          }),
          ...(project.kollektion?.slug ? [`${KOLLEKTION.param}:${project.kollektion.slug}`] : []),
        ],
      };
    });

  const counts = new Map<string, number>();
  for (const house of houses) {
    for (const tag of house.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const named = new Map(projects.flatMap((project) => project.topics).map((topic) => [topic.slug, topic]));

  const groups: ArchiveGroup[] = GROUPS.map((group) => ({
    param: group.param,
    label: group[lang],
    filters: [...named.values()]
      .filter((topic) => group.clusters.includes(topic.cluster) && (counts.get(`${group.param}:${topic.slug}`) ?? 0) >= MIN_HOUSES)
      .map((topic) => ({ slug: topic.slug, label: label(topic.slug, topic.name), count: counts.get(`${group.param}:${topic.slug}`)! }))
      .sort((a, b) => b.count - a.count),
  })).filter((group) => group.filters.length > 0);

  // The collections keep their own order (Pure, Pro, Premium) and the name they have in the CMS.
  const collections = new Map(
    projects.flatMap((project) => (project.kollektion?.slug ? [[project.kollektion.slug, project.kollektion.name] as const] : [])),
  );
  const rank = (slug: string) => KOLLEKTION.order.indexOf(slug) + 1 || KOLLEKTION.order.length + 1;
  const collectionFilters = [...collections]
    .map(([slug, name]) => ({ slug, label: name, count: counts.get(`${KOLLEKTION.param}:${slug}`) ?? 0 }))
    .filter((filter) => filter.count > 0)
    .sort((a, b) => rank(a.slug) - rank(b.slug));
  if (collectionFilters.length > 0) {
    groups.push({ param: KOLLEKTION.param, label: KOLLEKTION[lang], filters: collectionFilters });
  }

  return { houses, groups };
}
