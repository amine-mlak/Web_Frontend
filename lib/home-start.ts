import { strapiGet, strapiResponsiveImage, type StrapiMedia } from "@/lib/strapi";

/**
 * The parts of the start page that follow BEER's change list of 26 Nov 2026 and Jane's draft: the
 * introduction, the BEER Collection, the planner band, the region text and the closing band.
 * They are read in requests of their own, so the page still renders from the texts below while
 * the CMS has no such fields or the editors have not filled them yet.
 */

export type TextBlock = { eyebrow: string; title: string; emphasis: string; text: string };
export type Band = { title: string; emphasis: string; text: string; buttonLabel: string; buttonHref: string };

export type CollectionStrip = {
  id: string;
  name: string;
  line: string;
  text: string;
  linkLabel: string;
  /** Photo from the CMS; without one the page picks a project photo (`fallbackProject`). */
  image?: string;
  fallbackProject?: string;
};

export type HomeStart = {
  intro: TextBlock;
  collectionTitle: string;
  collectionEmphasis: string;
  strips: CollectionStrip[];
  planner: Band;
  region: TextBlock;
  closing: Band;
};

/** Texts of BEER's draft and of Christian Beer's mail of 28 Nov 2026 (price frames). */
export const HOME_START_FALLBACK: HomeStart = {
  intro: {
    eyebrow: "Küchenmanufaktur bei München",
    title: "Küchen nach Maß –",
    emphasis: "seit 1981 aus Wolfersdorf.",
    text: "Als Küchenmanufaktur bei Freising planen, fertigen und montieren wir Einbauküchen für München und das Umland – vom ersten Entwurf bis zur letzten Fuge aus einer Hand. Jede Küche entsteht in unserer eigenen Werkstatt: massiv, millimetergenau, gebaut für Jahrzehnte.",
  },
  collectionTitle: "BEER Collection",
  collectionEmphasis: "entdecken",
  strips: [
    {
      id: "collection",
      name: "BEER Collection",
      line: "Drei Kollektionen, eine Werkstatt",
      text: "Jede BEER Küche wird in Wolfersdorf geplant und gebaut. Pure, Pro und Premium unterscheiden sich in Auswahl, Material und Preisrahmen.",
      linkLabel: "Beispiele aus allen Kollektionen ansehen",
      fallbackProject: "eichenlamellen-ziegelgewoelbe",
    },
    {
      id: "pure",
      name: "Pure",
      line: "15.000 bis 25.000 Euro",
      text: "Die Schreinerküche nach Maß mit bewusst kleiner Auswahl: drei Fronten, drei Arbeitsplatten, drei Griffe.",
      linkLabel: "Beispiele der Kollektion Pure ansehen",
      fallbackProject: "muenchen-weiss-grifflos",
    },
    {
      id: "pro",
      name: "Pro",
      line: "22.000 bis 50.000 Euro",
      text: "Unsere Manufaktur-Kollektion: freie Maße, große Material- und Farbauswahl, individuelle Details. Die meisten BEER Küchen entstehen hier.",
      linkLabel: "Beispiele der Kollektion Pro ansehen",
      fallbackProject: "greige-schwarzer-stein-vorkueche",
    },
    {
      id: "premium",
      name: "Premium",
      line: "ab 45.000 Euro",
      text: "Alles aus Pro, dazu Sonderkonstruktionen, Messing, Edelstahl und Schwarzstahl, Arbeitsplatten auf Gehrung oder mit Bruchkante.",
      linkLabel: "Beispiele der Kollektion Premium ansehen",
      fallbackProject: "runde-insel-eichenstaebe-stein",
    },
  ],
  planner: {
    title: "Welche Küche",
    emphasis: "passt zu Ihnen?",
    text: "Beantworten Sie sieben kurze Fragen – unser Küchenplaner zeigt Ihnen Stile, Materialien und eine erste Preisspanne.",
    buttonLabel: "Küchenplaner starten",
    buttonHref: "/beratung",
  },
  region: {
    eyebrow: "Ausstellung Freising",
    title: "Küchenstudio für München, Freising",
    emphasis: "und das Umland.",
    text: "In unserer Ausstellung in Freising erleben Sie moderne Küchen, Landhausküchen und grifflose Designküchen in Originalgröße – mit Geräten von Bora, Miele, Gaggenau und Quooker. Wir beraten Sie persönlich, messen bei Ihnen auf und begleiten Ihr Projekt von Erding bis Dachau, von Pfaffenhofen bis München.",
  },
  closing: {
    title: "Sprechen wir über",
    emphasis: "Ihre Küche.",
    text: "Persönlich in der Ausstellung Freising oder bei Ihnen zu Hause.",
    buttonLabel: "Beratung anfragen",
    buttonHref: "/kontakt#termin",
  },
};

/** The two colour fields that have no colour page of their own, until the CMS holds them. */
export const HOME_COLOUR_FALLBACK = [
  {
    name: "Greige Küchen",
    text: "Zwischen Grau und Beige: ruhig, warm und gut mit Holz und Stein zu verbinden.",
    color: "#CDC3B4",
    fallbackProject: "greige-u-form-holzdecke",
    href: "/kuechen/farben",
  },
  {
    name: "Alle Farben",
    text: "Salbeigrün, Blau und viele weitere: alle Küchenfarben im Überblick.",
    color: "#9EAE92",
    split: "#40566F",
    fallbackProject: "salbei-schrankwand-lange-insel",
    href: "/kuechen/farben",
    linkLabel: "Alle Küchenfarben ansehen",
  },
];

/** The five kitchens of the row while none are picked in the CMS. */
export const HOME_REFERENCE_FALLBACK = [
  "graue-insel-weisse-schrankwand",
  "salbei-schrankwand-lange-insel",
  "schwarz-gas-eichenstufen-insel",
  "runde-insel-eichenstaebe-stein",
  "koenigsblau-landhaus-leder",
];

type CmsText = { eyebrow?: string; title?: string; emphasis?: string; text?: string } | null;
type CmsBand = { title?: string; emphasis?: string; text?: string; buttonLabel?: string; buttonHref?: string } | null;
type CmsLanding = {
  intro?: CmsText;
  region?: CmsText;
  planer?: CmsBand;
  schluss?: CmsBand;
  kollektion?: {
    title?: string;
    emphasis?: string;
    introName?: string;
    introZeile?: string;
    introText?: string;
    introLinkLabel?: string;
    introFoto?: StrapiMedia | null;
  } | null;
};
type CmsCollection = {
  name?: string;
  slug?: string;
  zeile?: string;
  text?: string;
  linkLabel?: string;
  foto?: StrapiMedia | null;
};

const word = (value: string | undefined | null, fallback: string) => value?.trim() || fallback;

/** A block from the CMS counts once it has its heading; otherwise the whole fallback stands. */
function textBlock(data: CmsText | undefined, fallback: TextBlock): TextBlock {
  if (!data?.title?.trim()) return fallback;
  return {
    eyebrow: data.eyebrow?.trim() ?? "",
    title: data.title.trim(),
    emphasis: data.emphasis?.trim() ?? "",
    text: word(data.text, fallback.text),
  };
}

function band(data: CmsBand | undefined, fallback: Band): Band {
  if (!data?.title?.trim()) return fallback;
  return {
    title: data.title.trim(),
    emphasis: data.emphasis?.trim() ?? "",
    text: data.text?.trim() ?? "",
    buttonLabel: word(data.buttonLabel, fallback.buttonLabel),
    buttonHref: word(data.buttonHref, fallback.buttonHref),
  };
}

const photo = (media?: StrapiMedia | null) =>
  media?.url ? strapiResponsiveImage(media, { srcWidth: 1600 }).src : undefined;

export async function fetchHomeStart(): Promise<HomeStart> {
  const fallback = HOME_START_FALLBACK;
  const [landingPayload, collectionPayload] = await Promise.all([
    strapiGet<{ data?: CmsLanding[] | CmsLanding }>("/api/landings", {
      "filters[slug][$eq]": "home",
      "fields[0]": "slug",
      "populate[intro]": "true",
      "populate[region]": "true",
      "populate[planer]": "true",
      "populate[schluss]": "true",
      "populate[kollektion][populate]": "introFoto",
    }),
    strapiGet<{ data?: CmsCollection[] }>("/api/kollektionen", {
      "sort[0]": "reihenfolge:asc",
      "populate[foto]": "true",
      "pagination[pageSize]": "10",
    }),
  ]);
  const landing = Array.isArray(landingPayload?.data) ? landingPayload?.data[0] : landingPayload?.data;
  const block = landing?.kollektion;

  const [introFallback, ...classFallbacks] = fallback.strips;
  const intro: CollectionStrip = block?.introName?.trim()
    ? {
        id: "collection",
        name: block.introName.trim(),
        line: block.introZeile?.trim() ?? "",
        text: block.introText?.trim() ?? "",
        linkLabel: word(block.introLinkLabel, introFallback.linkLabel),
        image: photo(block.introFoto),
        fallbackProject: introFallback.fallbackProject,
      }
    : introFallback;

  const rows = Array.isArray(collectionPayload?.data) ? collectionPayload.data : [];
  const fromCms = rows.flatMap((row, index): CollectionStrip[] => {
    const name = row.name?.trim();
    if (!name) return [];
    const known = classFallbacks.find((item) => item.id === row.slug) ?? classFallbacks[index];
    return [
      {
        id: row.slug?.trim() || name.toLowerCase(),
        name,
        line: row.zeile?.trim() ?? "",
        text: row.text?.trim() ?? "",
        linkLabel: word(row.linkLabel, `Beispiele der Kollektion ${name} ansehen`),
        image: photo(row.foto),
        fallbackProject: known?.fallbackProject,
      },
    ];
  });

  return {
    intro: textBlock(landing?.intro, fallback.intro),
    collectionTitle: word(block?.title, fallback.collectionTitle),
    collectionEmphasis: block?.title?.trim() ? (block.emphasis?.trim() ?? "") : fallback.collectionEmphasis,
    strips: [intro, ...(fromCms.length ? fromCms : classFallbacks)],
    planner: band(landing?.planer, fallback.planner),
    region: textBlock(landing?.region, fallback.region),
    closing: band(landing?.schluss, fallback.closing),
  };
}
