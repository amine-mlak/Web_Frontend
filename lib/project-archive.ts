import type { KitchenClusterSlug, Project } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";

export type ArchiveHouse = {
  href: string;
  title: string;
  image: string;
  srcSet?: string;
  /** The pill on the photo: "Kollektion Pro". Empty while the kitchen has no collection. */
  pill: string;
  /** The small line over the name: kitchen form and place ("Kochinsel · Freising"), as far as known. */
  kicker: string;
  /** Fronts, worktop and appliance brands from the kitchen's own facts ("Eiche · Naturstein · Bora, Miele"). */
  facts: string;
  /** Who designed the kitchen. Empty while nobody is picked in the CMS. */
  designer: string;
  /** What the kitchen shows, as "row:slug" ("stil:landhaus", "kollektion:pro"); the choices match on them. */
  tags: string[];
};

export type ArchiveFilter = {
  slug: string;
  /** The name on the choice and over the list once it is chosen ("Landhausküchen", "Kollektion Pro"). */
  label: string;
  heading: string;
  count: number;
  /** Küchenstil and Kollektion: a photo of one of their kitchens. Küchenfarbe: the colour. Kollektion: its line and short text. */
  image?: string;
  srcSet?: string;
  hex?: string;
  line?: string;
  text?: string;
  /** Kollektion: its text from the CMS, shown over the list once the collection is chosen. */
  intro?: string;
};
/** One question of the chooser. `param` is its name in the address: /projekte?kollektion=pro. */
export type ArchiveGroup = {
  param: "stil" | "farbe" | "form" | "kollektion";
  label: string;
  question: string;
  filters: ArchiveFilter[];
};

/** The questions of the chooser, in BEER's order and wording. Islands are a question of layout, so they sit with the forms. */
const GROUPS: {
  param: "stil" | "farbe" | "form";
  clusters: KitchenClusterSlug[];
  de: string;
  en: string;
  question: { de: string; en: string };
}[] = [
  {
    param: "stil",
    clusters: ["stile"],
    de: "Küchenstil",
    en: "Kitchen style",
    question: { de: "Welcher Stil gefällt Ihnen?", en: "Which style do you like?" },
  },
  {
    param: "farbe",
    clusters: ["farben"],
    de: "Küchenfarbe",
    en: "Kitchen colour",
    question: { de: "Welche Farbe soll Ihre Küche prägen?", en: "Which colour should shape your kitchen?" },
  },
  {
    param: "form",
    clusters: ["formen", "inseln"],
    de: "Küchenform",
    en: "Kitchen layout",
    question: { de: "Welche Form passt zu Ihrem Raum?", en: "Which layout suits your room?" },
  },
];

/** The last question: the BEER Kollektion of the kitchen. Wording from BEER's page design; no prices. */
export const KOLLEKTIONEN = {
  param: "kollektion",
  de: "Kollektion",
  en: "Collection",
  question: {
    de: "Drei Kollektionen, eine Manufaktur – wie viel Freiheit darf es sein?",
    en: "Three collections, one workshop – how much freedom would you like?",
  },
  items: [
    {
      slug: "pure",
      name: "Pure",
      line: { de: "Der klare Einstieg", en: "The clear start" },
      short: { de: "Manufakturqualität mit klarem Rahmen und stimmiger Vorauswahl.", en: "Workshop quality within a clear frame and a considered pre-selection." },
      text: {
        de: "Manufakturqualität mit klarem Rahmen: bewährte Grundrisse und eine ausgewählte Palette an Fronten, Arbeitsplatten und Details. Ideal, wenn Sie sich gerne an einer stimmigen Vorauswahl orientieren.",
        en: "Workshop quality within a clear frame: proven layouts and a selected range of fronts, worktops and details. Ideal if you like to follow a considered pre-selection.",
      },
    },
    {
      slug: "pro",
      name: "Pro",
      line: { de: "Die Manufaktur-Kollektion", en: "The workshop collection" },
      short: { de: "So gut wie alles ist möglich – hier entstehen die meisten Küchen.", en: "Almost anything is possible – most kitchens are built here." },
      text: {
        de: "Unser Standard, in dem so gut wie alles möglich ist: freie Maße, große Material- und Farbauswahl, individuelle Details. In Pro entstehen die meisten unserer Küchen.",
        en: "Our standard, in which almost anything is possible: free dimensions, a wide choice of materials and colours, individual details. Most of our kitchens are built in Pro.",
      },
    },
    {
      slug: "premium",
      name: "Premium",
      line: { de: "Das Einzelstück", en: "The one-off" },
      short: { de: "Eigene Lösungen, entwickelt nur für Ihr Projekt.", en: "Solutions of their own, developed only for your project." },
      text: {
        de: "Für besondere Räume und besondere Wünsche: Wir entwickeln eigene Lösungen nur für Ihr Projekt – von der Sonderkonstruktion bis zum eigens gefertigten Detail.",
        en: "For special rooms and special wishes: we develop solutions only for your project – from the special construction to the detail made for it alone.",
      },
    },
  ],
} as const;

const PARAM_OF = new Map(GROUPS.flatMap((group) => group.clusters.map((cluster) => [cluster, group.param] as const)));

/** One or two words per theme for the small line on a card: "Kochinsel" reads better there than a full name. */
const SHORT: Record<string, { de: string; en: string }> = {
  "u-form": { de: "U-Form", en: "U-shape" },
  "l-form": { de: "L-Form", en: "L-shape" },
  zeile: { de: "Küchenzeile", en: "Single line" },
  kochinsel: { de: "Kochinsel", en: "Cooking island" },
  essinsel: { de: "Insel mit Sitzplatz", en: "Island with seating" },
  arbeitsinsel: { de: "Arbeitsinsel", en: "Work island" },
};

/** Every BEER kitchen is made to measure, so the theme tells nothing apart. */
const SKIP = new Set(["nach-mass"]);
/** A choice with one or two kitchens behind it is not worth a place in the row. */
const MIN_HOUSES = 3;
/** "Raum München" stands on most kitchens and names no place. */
const NO_PLACE = /^(Raum\s|Munich area|Greater Munich)/i;

/** A collection as the CMS has it (start page strips): its text and photo. */
export type ArchiveCollection = { slug: string; text: string; image?: string };

/** Where a Kollektion link leads: the reference list with that collection chosen, at the chooser. */
export function kollektionHref(slug?: string, base = "/projekte") {
  return slug ? `${base}?${KOLLEKTIONEN.param}=${slug}#auswahl` : `${base}?auswahl=${KOLLEKTIONEN.param}#auswahl`;
}

/** Every reference kitchen with a photo, and the questions that lead through them. */
export function projectArchive(projects: Project[], locale: Locale, collections: ArchiveCollection[] = []) {
  const lang = locale === "en" ? "en" : "de";
  const collectionWord = KOLLEKTIONEN[lang];

  const houses: ArchiveHouse[] = projects
    .filter((project) => project.image)
    .map((project) => {
      const topics = project.topics.filter((topic) => !SKIP.has(topic.slug));
      const form = topics.find((topic) => PARAM_OF.get(topic.cluster) === "form");
      const place = project.place && !NO_PLACE.test(project.place) ? project.place : "";
      const materials = project.materials.map((item) => item.name).slice(0, 3);
      const brands = project.brands.map((item) => item.name).slice(0, 3).join(", ");
      return {
        href: `/projekte/${project.slug}`,
        title: project.title,
        image: project.image,
        srcSet: project.srcSet,
        pill: project.kollektion?.name ? `${collectionWord} ${project.kollektion.name}` : "",
        kicker: [form ? (SHORT[form.slug]?.[lang] ?? form.name) : "", place].filter(Boolean).join(" · "),
        facts: [...materials, brands].filter(Boolean).join(" · "),
        designer: project.designer?.name ?? "",
        tags: [
          ...topics.flatMap((topic) => {
            const param = PARAM_OF.get(topic.cluster);
            return param ? [`${param}:${topic.slug}`] : [];
          }),
          ...(project.kollektion?.slug ? [`${KOLLEKTIONEN.param}:${project.kollektion.slug}`] : []),
        ],
      };
    });

  const counts = new Map<string, number>();
  for (const house of houses) {
    for (const tag of house.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const named = new Map(projects.flatMap((project) => project.topics).map((topic) => [topic.slug, topic]));
  // A style shows one of its own kitchens: the first one no other style shows yet.
  const used = new Set<string>();
  const photoOf = (tag: string) => {
    const house = houses.find((item) => item.tags.includes(tag) && !used.has(item.image)) ?? houses.find((item) => item.tags.includes(tag));
    if (house) used.add(house.image);
    return house ? { image: house.image, srcSet: house.srcSet } : {};
  };

  const groups: ArchiveGroup[] = GROUPS.map((group) => ({
    param: group.param,
    label: group[lang],
    question: group.question[lang],
    filters: [...named.values()]
      .filter((topic) => group.clusters.includes(topic.cluster) && (counts.get(`${group.param}:${topic.slug}`) ?? 0) >= MIN_HOUSES)
      .sort((a, b) => (counts.get(`${group.param}:${b.slug}`) ?? 0) - (counts.get(`${group.param}:${a.slug}`) ?? 0))
      .map((topic) => ({
        slug: topic.slug,
        label: topic.name,
        heading: topic.name,
        count: counts.get(`${group.param}:${topic.slug}`)!,
        ...(group.param === "stil" ? photoOf(`stil:${topic.slug}`) : {}),
        ...(group.param === "farbe" && topic.hex ? { hex: topic.hex } : {}),
      })),
  })).filter((group) => group.filters.length > 0);

  // Pure, Pro, Premium in BEER's order. One without kitchens yet is still a choice: it shows its
  // text and an empty list. A kitchen of the collection is its picture, else the photo from the CMS.
  const collectionFilters = KOLLEKTIONEN.items
    .map((item) => {
      const cms = collections.find((entry) => entry.slug === item.slug);
      const own = photoOf(`${KOLLEKTIONEN.param}:${item.slug}`);
      return {
      slug: item.slug as string,
      label: item.name as string,
      heading: `${collectionWord} ${item.name}`,
      count: counts.get(`${KOLLEKTIONEN.param}:${item.slug}`) ?? 0,
      line: item.line[lang] as string,
      text: item.short[lang] as string,
      intro: cms?.text || undefined,
      ...(own.image ? own : cms?.image ? { image: cms.image } : {}),
    };
    });
  if (collectionFilters.length > 0) {
    groups.push({ param: "kollektion", label: collectionWord, question: KOLLEKTIONEN.question[lang], filters: collectionFilters });
  }

  return { houses, groups };
}
