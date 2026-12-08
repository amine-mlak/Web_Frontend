import { plain, wide } from "@/components/beispiel/stil";
import type { KitchenTopic, Project } from "@/lib/catalog";
import { HOME_COLOUR_FALLBACK } from "@/lib/home-start";
import type { HomeCms } from "@/lib/strapi";

/**
 * The four colour choices of BEER's change list – Weiß, Schwarz, Greige and "Alle Farben" – as
 * the start page shows them. The Küchenfarben overview opens on the same four (Christian Beer,
 * 5 Dec 2026: "die richtigen Farben … wie auf der Startseite schon richtig umgesetzt").
 */
export type ColourChoice = {
  name: string;
  text?: string;
  href: string;
  image: string;
  alt: string;
  /** Colour of the dot. */
  color: string;
  /** Second colour of a dot that stands for several colours: the dot is split in two halves. */
  split?: string;
  linkLabel?: string;
  /** The colour page the choice stands for; empty for Greige and "Alle Farben". */
  slug?: string;
};

/**
 * Whether the start page entry in the CMS has been filled in its new form. The small line above
 * the references is a field only the new form has; until it is filled, the opening words, the
 * colours and the references come from the change list (code), not from the older entry.
 */
export function cmsIsNew(home: HomeCms) {
  return Boolean(home.projekte?.eyebrow);
}

/** The first sentence of a colour page's opening text, for the panel beside its photo. */
export function firstSentence(text: string) {
  const clean = plain(text).replace(/[#*_>`]/g, "");
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end > 20 ? clean.slice(0, end + 1) : clean;
  return sentence.length <= 170 ? sentence : "";
}

/** A dot in one colour, or split in two halves. */
export function colourTone(choice: Pick<ColourChoice, "color" | "split">) {
  return choice.split ? `linear-gradient(135deg, ${choice.color} 50%, ${choice.split} 50%)` : choice.color;
}

/** Colours with a page of their own are picked in the CMS (Weiß, Schwarz); the other fields follow. */
export function startColourChoices(home: HomeCms, topics: KitchenTopic[], projects: Project[]): ColourChoice[] {
  const fromCmsForm = cmsIsNew(home);
  const withPhoto = projects.filter((project) => project.image);
  const colourPages = topics.filter((topic) => topic.cluster === "farben");
  const colourSlugs = fromCmsForm && home.entdecken?.colourPicks?.length ? home.entdecken.colourPicks : ["weiss", "schwarz"];
  const fromPages: ColourChoice[] = colourSlugs.flatMap((slug) => {
    const page = colourPages.find((topic) => topic.slug === slug);
    if (!page?.image || !page.hex) return [];
    return [
      {
        name: page.name,
        text: firstSentence(page.intro ?? ""),
        href: `/kuechen/farben/${page.slug}`,
        image: page.image,
        alt: page.name,
        color: page.hex,
        slug: page.slug,
      },
    ];
  });
  const fromCms: ColourChoice[] = (fromCmsForm ? (home.entdecken?.colors ?? []) : []).map((tile) => ({
    name: tile.title,
    text: tile.text ? plain(tile.text) : undefined,
    href: tile.href,
    image: tile.image,
    alt: tile.alt,
    color: tile.color,
    split: tile.color2,
    linkLabel: tile.buttonLabel || undefined,
  }));
  const fromCode: ColourChoice[] = HOME_COLOUR_FALLBACK.flatMap((item) => {
    const project = withPhoto.find((candidate) => candidate.slug === item.fallbackProject);
    if (!project) return [];
    return [
      {
        name: item.name,
        text: item.text,
        href: item.href,
        image: wide(project.image, 1600),
        alt: project.title,
        color: item.color,
        split: item.split,
        linkLabel: item.linkLabel,
      },
    ];
  });
  return [...fromPages, ...(fromCms.length ? fromCms : fromCode)];
}
