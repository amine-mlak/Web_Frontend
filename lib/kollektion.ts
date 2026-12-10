import type { Project } from "@/lib/catalog";
import { fetchHomeStart } from "@/lib/home-start";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTIONEN } from "@/lib/project-archive";

/**
 * The BEER Kollektion pages: /kuechen/kollektion and one page each for Pure, Pro and Premium.
 * Names, lines, texts and photos are the CMS entries "Kollektionen" (the start page strips); the
 * CMS holds them in German only, so the English pages take the English wording of BEER's
 * reference page design (KOLLEKTIONEN). The kitchens are the ones marked with the collection.
 */

export const KOLLEKTION_PATH = "/kuechen/kollektion";

/** The page of one collection, or the overview. */
export function kollektionPageHref(slug?: string) {
  return slug ? `${KOLLEKTION_PATH}/${slug}` : KOLLEKTION_PATH;
}

export type KollektionEntry = {
  slug: string;
  name: string;
  /** "Kollektion Pro" / "Collection Pro": the page title and the pill on reference cards. */
  title: string;
  line: string;
  /** The line from the CMS only ("Unsere Manufaktur-Kollektion"); empty where the CMS has none. */
  zeile: string;
  text: string;
  /** One sentence from BEER's reference page design ("Eigene Lösungen, entwickelt nur für Ihr Projekt."). */
  short: string;
  /** The longer text of BEER's reference page design for the collection. */
  design: string;
  /** Pure 1, Pro 2, Premium 3: how much freedom the collection gives. */
  level: number;
  /** "Beispiele der Kollektion Pro ansehen": the way to the reference list with this collection chosen. */
  linkLabel: string;
  image?: string;
  kitchens: Project[];
};

export type KollektionOverview = {
  /** "BEER Kollektion" with the start page's introduction to the three. */
  title: string;
  text: string;
  image?: string;
  entries: KollektionEntry[];
  /** The start page's closing band. */
  closing: { title: string; text: string; buttonLabel: string; buttonHref: string };
  /** The start page's planner band ("Welche Küche passt zu Ihnen?"), CMS block "planer". */
  planner: { title: string; text: string; buttonLabel: string; buttonHref: string };
};

export async function fetchKollektionen(locale: Locale, projects: Project[]): Promise<KollektionOverview> {
  const start = await fetchHomeStart();
  const en = locale === "en";
  const [intro, ...strips] = start.strips;
  const word = KOLLEKTIONEN[en ? "en" : "de"];
  const entries = strips.map((strip, index): KollektionEntry => {
    const coded = KOLLEKTIONEN.items.find((item) => item.slug === strip.id);
    return {
      slug: strip.id,
      name: strip.name,
      title: `${word} ${strip.name}`,
      // The CMS line first; Pure and Premium have none there, BEER's design names one for each.
      line: en ? (coded?.line.en ?? "") : strip.line || coded?.line.de || "",
      zeile: en ? "" : strip.line,
      text: en ? (coded?.text.en ?? "") : strip.text,
      short: coded?.short[en ? "en" : "de"] ?? "",
      design: coded?.text[en ? "en" : "de"] ?? "",
      level: index + 1,
      linkLabel: en ? `See ${strip.name} references` : strip.linkLabel,
      image: strip.image,
      kitchens: projects.filter((project) => project.image && project.kollektion?.slug === strip.id),
    };
  });
  const closing = start.closing;
  const planner = start.planner;
  return {
    title: en ? "BEER Collection" : intro.name,
    text: en
      ? "Every BEER kitchen is made in our workshop. The three collections differ in how much freedom there is in planning and material."
      : intro.text,
    image: intro.image,
    entries,
    planner: {
      title: [planner.title, planner.emphasis].filter(Boolean).join(" "),
      text: planner.text,
      buttonLabel: planner.buttonLabel,
      buttonHref: planner.buttonHref,
    },
    // English: the closing words of the reference page design.
    closing: en
      ? {
          title: "The next reference could be yours.",
          text: "No obligation, on the phone or with us in the showroom in Wolfersdorf.",
          buttonLabel: "Request a consultation",
          buttonHref: closing.buttonHref,
        }
      : {
          title: [closing.title, closing.emphasis].filter(Boolean).join(" "),
          text: closing.text,
          buttonLabel: closing.buttonLabel,
          buttonHref: closing.buttonHref,
        },
  };
}
