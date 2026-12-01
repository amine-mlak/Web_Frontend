import { draftMode } from "next/headers";
import {
  FALLBACK_FAQ_ITEMS,
  FALLBACK_FAQ_THEMES,
  homeFaqItems,
  type FaqEntry,
  type FaqTheme,
} from "@/lib/faq";
import type { ApplianceBrandLogo } from "@/lib/appliance-media";
import { mapSeo, SEO_POPULATE, type CmsSeo } from "@/lib/cms-seo";
import { footerFallback, type FooterContent, type SocialIcon } from "@/lib/footer";
import { DEFAULT_LOCALE } from "@/lib/i18n";
import type { InstagramPost } from "@/lib/instagram";
import { getRequestLocale } from "@/lib/locale";
import { menuPanels, type MenuPanel } from "@/lib/navigation";

const FALLBACK_STRAPI_URL = "https://cms.beer.de";

export const STRAPI_URL = (
  process.env.STRAPI_URL ??
  process.env.NEXT_PUBLIC_STRAPI_URL ??
  FALLBACK_STRAPI_URL
).replace(/\/$/, "");

const STRAPI_HOST = new URL(STRAPI_URL).hostname;
const CMS_UPLOAD_PREFIX = "/cms-uploads";
const CMS_OPT_PREFIX = "/cms-opt";
const OPT_WIDTHS = [1280, 1600, 1920, 2560, 3840];
/** Widths /cms-opt cuts from a CMS web version (app/cms-opt/[width]/[...path]/route.ts). */
const SMALL_OPT_WIDTHS = [320, 480, 640, 960];

const FETCH_TIMEOUT_MS = 4000;
const REVALIDATE_SECONDS = 120;

export type HeroSlide = {
  src: string;
  srcSet?: string;
  alt: string;
};

export type KachelTile = {
  title: string;
  text?: string;
  buttonLabel?: string;
  href: string;
  image: string;
  srcSet?: string;
  alt: string;
  color: string;
  /** Second colour of a field that stands for several colours ("Alle Farben"). */
  color2?: string;
};

export type KachelnContent = {
  eyebrow: string;
  intro: string;
  colors: KachelTile[];
};

export type EntdeckenPanel = {
  title: string;
  subtitle: string;
  buttonLabel: string;
  href: string;
  image: string;
  srcSet?: string;
  alt: string;
};

export type EntdeckenContent = {
  /** Heading and sentence of the section; the start page falls back to its own. */
  title?: string;
  text?: string;
  panels: EntdeckenPanel[];
  /** The kitchen colours under the fields, with their heading and the link beside it. */
  coloursTitle?: string;
  coloursLinkLabel?: string;
  /** Addresses of the colours picked from the collection Küchen · Farben, in page order. */
  colourPicks?: string[];
  /** The earlier hand-written colour tiles; used while no colours are picked. */
  colors?: KachelTile[];
};



/** Start page: the words around the three newest projects. */
export type HomeProjectsContent = {
  /** The small line above the heading. */
  eyebrow?: string;
  title?: string;
  text?: string;
  linkLabel?: string;
  /** Addresses of the kitchens to show, in this order; without any the three newest appear. */
  picks?: string[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqContent = {
  eyebrow: string;
  title: string;
  items: FaqItem[];
  quote?: string;
  quoteSource?: string;
  quoteEyebrow?: string;
};

export type { FaqEntry, FaqTheme };

export type ProcessIcon = "consult" | "plan" | "factory" | "handover";

export type ProcessContent = {
  eyebrow: string;
  title: string;
  /** The sentence beside the heading. */
  text?: string;
  buttonLabel: string;
  buttonHref: string;
  steps: {
    step: string;
    title: string;
    description: string;
    icon: ProcessIcon;
    /** The photo shown beside this step. */
    image?: string;
    alt?: string;
  }[];
  /** The quote that closes the section. */
  quote?: string;
  quoteSource?: string;
};

export type BeratungContent = {
  eyebrow: string;
  title: string;
  intro: string;
  company: string;
  street: string;
  city: string;
  phoneLabel: string;
  phoneHref: string;
  email: string;
};

export type HeroIntroContent = {
  eyebrow: string;
  title: string;
  emphasis: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
};

export type HomeCms = {
  title?: string;
  slug?: string;
  /** The landing's SEO block and the language it was written in. */
  seo?: CmsSeo;
  contentLocale?: string;
  heroSlides: HeroSlide[];
  heroPanel: HeroIntroContent | null;
  kacheln: KachelnContent | null;
  entdecken: EntdeckenContent | null;
  projekte: HomeProjectsContent | null;
  faq: FaqContent | null;
  ablauf: ProcessContent | null;
  beratung: BeratungContent | null;
};

type StrapiFormat = {
  url?: string;
  width?: number;
};

export type StrapiMedia = {
  url?: string;
  width?: number;
  height?: number;
  alternativeText?: string | null;
  formats?: {
    large?: StrapiFormat;
    medium?: StrapiFormat;
    small?: StrapiFormat;
  };
};

type StrapiHeroSlide = {
  alt?: string;
  image?: StrapiMedia;
};

type StrapiColorTile = {
  title?: string;
  text?: string;
  buttonLabel?: string;
  href?: string;
  alt?: string;
  color?: string;
  color2?: string;
  image?: StrapiMedia;
};

type StrapiDiscoverPanel = {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  href?: string;
  alt?: string;
  image?: StrapiMedia;
};

type StrapiFaqItem = {
  question?: string;
  answer?: string;
};

type StrapiFaqPick = {
  item?: unknown;
};

type StrapiFaqBlock = {
  eyebrow?: string;
  title?: string;
  quote?: string;
  quoteSource?: string;
  quoteEyebrow?: string;
  items?: StrapiFaqItem[];
  theme?: unknown;
  questions?: StrapiFaqPick[] | unknown;
};

/** A row that picks an entry of a collection; everything shown comes from that entry. */
type StrapiPick = { farbe?: { slug?: string } | null; projekt?: { slug?: string } | null };

type StrapiProcess = {
  eyebrow?: string;
  title?: string;
  text?: string;
  buttonLabel?: string;
  buttonHref?: string;
  steps?: {
    step?: string;
    title?: string;
    description?: string;
    icon?: string;
    image?: StrapiMedia;
    alt?: string;
  }[];
  quote?: string;
  quoteSource?: string;
};

type StrapiLandingEntry = {
  title?: string;
  slug?: string;
  locale?: string;
  seo?: unknown;
  hero?: {
    eyebrow?: string;
    title?: string;
    emphasis?: string;
    text?: string;
    buttonLabel?: string;
    buttonHref?: string;
    slides?: StrapiHeroSlide[];
  };
  kacheln?: {
    eyebrow?: string;
    intro?: string;
    colors?: StrapiColorTile[];
  };
  ablauf?: StrapiProcess;
  entdecken?: {
    title?: string;
    text?: string;
    panels?: StrapiDiscoverPanel[];
    coloursTitle?: string;
    coloursLinkLabel?: string;
    farben?: StrapiPick[];
    colors?: StrapiColorTile[];
  };
  projekte?: {
    eyebrow?: string;
    title?: string;
    text?: string;
    linkLabel?: string;
    auswahl?: StrapiPick[];
  };
  faq?: StrapiFaqBlock;
  beratung?: {
    eyebrow?: string;
    title?: string;
    intro?: string;
    company?: string;
    street?: string;
    city?: string;
    phoneLabel?: string;
    phoneHref?: string;
    email?: string;
  };
};

type StrapiLandingResponse = {
  data?: StrapiLandingEntry | StrapiLandingEntry[] | null;
};

type ImageSize = "large" | "medium" | "small" | "original";

export function strapiMediaUrl(url?: string | null) {
  if (!url) {
    return "";
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      const parsed = new URL(url);
      if (
        parsed.hostname === STRAPI_HOST &&
        parsed.pathname.startsWith("/uploads/")
      ) {
        return `${CMS_UPLOAD_PREFIX}${parsed.pathname.slice("/uploads".length)}`;
      }
    } catch {
      return url;
    }

    return url;
  }

  if (url.startsWith("/uploads/")) {
    return `${CMS_UPLOAD_PREFIX}${url.slice("/uploads".length)}`;
  }

  return `${STRAPI_URL}${url}`;
}

export function strapiImageUrl(
  image?: StrapiMedia | null,
  size: ImageSize = "large",
) {
  if (size === "original") {
    return strapiMediaUrl(image?.url);
  }

  const url =
    image?.formats?.[size]?.url ??
    image?.formats?.large?.url ??
    image?.formats?.medium?.url ??
    image?.formats?.small?.url ??
    image?.url;

  return strapiMediaUrl(url);
}

function cmsOptUrl(originalUrl: string, width: number) {
  if (!originalUrl.startsWith(`${CMS_UPLOAD_PREFIX}/`)) {
    return "";
  }

  return `${CMS_OPT_PREFIX}/${width}/${originalUrl.slice(CMS_UPLOAD_PREFIX.length + 1)}`;
}

export function strapiResponsiveImage(
  image?: StrapiMedia | null,
  options?: { srcWidth?: number },
) {
  const srcWidth = options?.srcWidth ?? 1920;
  const originalUrl = strapiMediaUrl(image?.url);
  const originalWidth = image?.width;
  const candidates: { url: string; width: number }[] = [];
  const add = (url?: string, width?: number, fallbackWidth?: number) => {
    const mapped = url?.startsWith("/") || url?.startsWith("http")
      ? url
      : strapiMediaUrl(url);
    const resolvedWidth = width || fallbackWidth;
    if (!mapped || !resolvedWidth) {
      return;
    }
    if (candidates.some((item) => item.url === mapped)) {
      return;
    }
    candidates.push({ url: mapped, width: resolvedWidth });
  };

  // Small widths are cut by /cms-opt from the CMS's largest web version (about 1000 px), not from
  // the multi-megabyte original: WebP, cached for a year, and small enough for phones and cards.
  // The CMS's own JPEG versions are only the fallback when that is not possible.
  const web = [image?.formats?.large, image?.formats?.medium, image?.formats?.small].find(
    (format) => format?.url && format.width,
  );
  const webUrl = strapiMediaUrl(web?.url);
  const smallFromWeb = web?.width
    ? SMALL_OPT_WIDTHS.filter((width) => width <= web.width!).map((width) => ({ url: cmsOptUrl(webUrl, width), width }))
    : [];
  if (smallFromWeb.length > 0 && smallFromWeb.every((item) => item.url)) {
    for (const item of smallFromWeb) add(item.url, item.width);
  } else {
    add(strapiMediaUrl(image?.formats?.small?.url), image?.formats?.small?.width, 500);
    add(strapiMediaUrl(image?.formats?.medium?.url), image?.formats?.medium?.width, 750);
    add(strapiMediaUrl(image?.formats?.large?.url), image?.formats?.large?.width, 1000);
  }

  if (originalUrl && originalWidth) {
    if (originalWidth <= 1920) {
      // /cms-opt never enlarges, so the 1920 version of a smaller original keeps its own width.
      add(cmsOptUrl(originalUrl, 1920) || originalUrl, originalWidth);
    } else {
      for (const width of OPT_WIDTHS) {
        if (width <= originalWidth) {
          add(cmsOptUrl(originalUrl, width), width);
        }
      }
    }
  }

  candidates.sort((left, right) => left.width - right.width);

  const preferred =
    candidates.find((item) => item.width >= srcWidth) ?? candidates.at(-1);
  const src = preferred?.url || "";

  if (!src) {
    return { src: "", srcSet: undefined as string | undefined };
  }

  return {
    src,
    srcSet:
      candidates.length > 1
        ? candidates.map((item) => `${item.url} ${item.width}w`).join(", ")
        : undefined,
  };
}

async function previewDraftEnabled() {
  try {
    const { isEnabled } = await draftMode();
    return isEnabled;
  } catch {
    return false;
  }
}

async function fetchStrapi(path: string, query: Record<string, string>, preview: boolean) {
  const url = new URL(path, `${STRAPI_URL}/`);
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }
  if (preview) {
    url.searchParams.set("status", "draft");
  }

  const headers: Record<string, string> = {};
  if (preview && process.env.STRAPI_API_TOKEN) {
    headers.Authorization = `Bearer ${process.env.STRAPI_API_TOKEN}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    return await fetch(url, {
      headers,
      signal: controller.signal,
      ...(preview
        ? { cache: "no-store" as const }
        : {
            next: {
              revalidate: REVALIDATE_SECONDS,
              tags: ["strapi", `strapi-locale-${query.locale || DEFAULT_LOCALE}`],
            },
          }),
    });
  } finally {
    clearTimeout(timer);
  }
}

function isEmptyStrapiPayload(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return true;
  }

  const data = (payload as { data?: unknown }).data;
  if (data == null) {
    return true;
  }

  return Array.isArray(data) && data.length === 0;
}

/**
 * Collections whose English entries the website already uses. For every other collection an English page
 * reads the German entries (and its English texts from code) until that type's English versions exist in
 * the CMS; then the type is added here.
 */
const EN_FROM_CMS = new Set(["/api/faq-themes", "/api/faq-items", "/api/landings"]);

type StrapiRow = { documentId?: string };

/**
 * An English list in the German order: each German entry is replaced by its English version where one
 * exists. (Asking Strapi for English alone would hide every entry that has no English version yet.)
 */
async function mergeEnglish<T>(
  german: T,
  query: Record<string, string>,
  locale: string,
  load: (query: Record<string, string>) => Promise<T | null>,
): Promise<T> {
  const rows = (german as { data?: StrapiRow[] }).data ?? [];
  const ids = rows.map((row) => row.documentId).filter((id): id is string => Boolean(id));
  if (ids.length === 0) {
    return german;
  }
  const englishQuery: Record<string, string> = { ...query, locale, "pagination[page]": "1", "pagination[pageSize]": String(ids.length) };
  ids.forEach((id, index) => {
    englishQuery[`filters[documentId][$in][${index}]`] = id;
  });
  const english = await load(englishQuery);
  const byId = new Map(((english as { data?: StrapiRow[] } | null)?.data ?? []).map((row) => [row.documentId, row]));
  return { ...german, data: rows.map((row) => byId.get(row.documentId) ?? row) };
}

export async function strapiGet<T>(path: string, query: Record<string, string> = {}) {
  const preview = await previewDraftEnabled();
  let locale = query.locale;
  if (!locale) {
    try {
      locale = await getRequestLocale();
    } catch {
      locale = DEFAULT_LOCALE;
    }
  }

  const load = async (nextQuery: Record<string, string>) => {
    let response = await fetchStrapi(path, nextQuery, preview);
    if (preview && !response.ok) {
      response = await fetchStrapi(path, nextQuery, false);
    }
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as T;
  };

  try {
    if (locale === DEFAULT_LOCALE) {
      return await load({ ...query, locale });
    }
    const german = await load({ ...query, locale: DEFAULT_LOCALE });
    if (german && Array.isArray((german as { data?: unknown }).data)) {
      return EN_FROM_CMS.has(path) ? await mergeEnglish(german, query, locale, load) : german;
    }
    // A single type (header, footer, planner …): its English version when there is one.
    const english = await load({ ...query, locale });
    return isEmptyStrapiPayload(english) ? german : english;
  } catch {
    return null;
  }
}

function isHexColor(value: string) {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);
}

function mapHeroPanel(
  hero?: StrapiLandingEntry["hero"],
): HeroIntroContent | null {
  const title = hero?.title?.trim() || "";
  const text = hero?.text?.trim() || "";
  if (!title || !text) {
    return null;
  }

  return {
    eyebrow: hero?.eyebrow?.trim() || "",
    title,
    emphasis: hero?.emphasis?.trim() || "",
    text,
    buttonLabel: hero?.buttonLabel?.trim() || "Ideen ansehen",
    buttonHref: hero?.buttonHref?.trim() || "/kuechen",
  };
}

function mapHeroSlides(slides?: StrapiHeroSlide[]): HeroSlide[] {
  return (slides ?? [])
    .map((slide) => {
      // Full-screen photos in the sizes the screen needs, not the camera original (7,000 px).
      const image = strapiResponsiveImage(slide.image, { srcWidth: 1920 });
      return { src: image.src, srcSet: image.srcSet, alt: slide.alt?.trim() || "" };
    })
    .filter((slide) => slide.src);
}

function mapKachelnContent(data?: {
  eyebrow?: string;
  intro?: string;
  colors?: StrapiColorTile[];
} | null): KachelnContent | null {
  if (!data) {
    return null;
  }

  const colors = mapColorTiles(data.colors);

  if (colors.length === 0) {
    return null;
  }

  return {
    eyebrow: data.eyebrow?.trim() || "Die Kacheln · Geteilte Bildtafeln",
    intro:
      data.intro?.trim() ||
      "Keine Liste – Tafeln. Zur Hälfte das Projekt, zur Hälfte Material und Farbe. So wird die Wahl der Küchenfarbe zum Erlebnis.",
    colors,
  };
}

function mapColorTiles(tiles?: StrapiColorTile[]): KachelTile[] {
  return (tiles ?? [])
    .map((tile) => {
      const image = strapiResponsiveImage(tile.image, { srcWidth: 1600 });
      return {
        title: tile.title?.trim() || "",
        text: tile.text?.trim() || "",
        buttonLabel: tile.buttonLabel?.trim() || "",
        href: tile.href?.trim() || "#kacheln",
        image: image.src,
        srcSet: image.srcSet,
        alt: tile.alt?.trim() || tile.title?.trim() || "",
        color: tile.color?.trim() || "",
        color2: tile.color2?.trim() && isHexColor(tile.color2.trim()) ? tile.color2.trim() : undefined,
      };
    })
    .filter((tile) => tile.title && tile.image && isHexColor(tile.color));
}

function mapEntdeckenContent(
  data?: StrapiLandingEntry["entdecken"] | null,
): EntdeckenContent | null {
  const mapped = (data?.panels ?? [])
    .map((panel) => {
      const image = strapiResponsiveImage(panel.image, { srcWidth: 1600 });
      return {
        title: panel.title?.trim() || "",
        subtitle: panel.subtitle?.trim() || "",
        buttonLabel: panel.buttonLabel?.trim() || "Entdecken",
        href: panel.href?.trim() || "#entdecken",
        image: image.src,
        srcSet: image.srcSet,
        alt: panel.alt?.trim() || panel.title?.trim() || "",
      };
    })
    .filter((panel) => panel.title && panel.image);

  if (mapped.length === 0) {
    return null;
  }

  const colors = mapColorTiles(data?.colors);
  const colourPicks = mapPicks(data?.farben);
  return {
    title: data?.title?.trim() || undefined,
    text: data?.text?.trim() || undefined,
    panels: mapped,
    coloursTitle: data?.coloursTitle?.trim() || undefined,
    coloursLinkLabel: data?.coloursLinkLabel?.trim() || undefined,
    colourPicks: colourPicks.length > 0 ? colourPicks : undefined,
    colors: colors.length > 0 ? colors : undefined,
  };
}

/** The addresses of the picked entries, in the order of the rows. */
function mapPicks(rows?: StrapiPick[]): string[] {
  return (rows ?? []).flatMap((row) => {
    const slug = (row.farbe ?? row.projekt)?.slug?.trim();
    return slug ? [slug] : [];
  });
}

function mapProjekteContent(data?: StrapiLandingEntry["projekte"] | null): HomeProjectsContent | null {
  const eyebrow = data?.eyebrow?.trim();
  const title = data?.title?.trim();
  const text = data?.text?.trim();
  const linkLabel = data?.linkLabel?.trim();
  const picks = mapPicks(data?.auswahl);
  return eyebrow || title || text || linkLabel || picks.length
    ? { eyebrow, title, text, linkLabel, picks: picks.length > 0 ? picks : undefined }
    : null;
}


const PROCESS_ICONS: ProcessIcon[] = ["consult", "plan", "factory", "handover"];

function mapProcessContent(data?: StrapiProcess | null): ProcessContent | null {
  if (!data) {
    return null;
  }

  const steps = (data.steps ?? [])
    .map((item) => ({
      step: item.step?.trim() || "",
      title: item.title?.trim() || "",
      description: item.description?.trim() || "",
      icon: PROCESS_ICONS.includes(item.icon as ProcessIcon)
        ? (item.icon as ProcessIcon)
        : "consult",
      image: strapiResponsiveImage(item.image, { srcWidth: 1600 }).src || undefined,
      alt: item.alt?.trim() || undefined,
    }))
    .filter((item) => item.step && item.title && item.description);

  if (steps.length === 0) {
    return null;
  }

  return {
    eyebrow: data.eyebrow?.trim() || "Der Weg zur Küche",
    title: data.title?.trim() || "Von der ersten Idee bis zur Übergabe",
    text: data.text?.trim() || undefined,
    buttonLabel: data.buttonLabel?.trim() || "Entdecken",
    buttonHref: data.buttonHref?.trim() || "#ablauf",
    steps,
    quote: data.quote?.trim() || undefined,
    quoteSource: data.quoteSource?.trim() || undefined,
  };
}

function mapBeratungContent(data?: {
  eyebrow?: string;
  title?: string;
  intro?: string;
  company?: string;
  street?: string;
  city?: string;
  phoneLabel?: string;
  phoneHref?: string;
  email?: string;
} | null): BeratungContent | null {
  if (!data?.title?.trim() || !data.intro?.trim()) {
    return null;
  }

  return {
    eyebrow: data.eyebrow?.trim() || "Persönliche Beratung",
    title: data.title.trim(),
    intro: data.intro.trim(),
    company: data.company?.trim() || "BEER GmbH",
    street: data.street?.trim() || "Badendorf 6",
    city: data.city?.trim() || "85395 Wolfersdorf",
    phoneLabel: data.phoneLabel?.trim() || "T 08168 909910",
    phoneHref: data.phoneHref?.trim() || "tel:+498168909910",
    email: data.email?.trim() || "info@beer.de",
  };
}

const PICKS_POPULATE = {
  "populate[entdecken][populate][farben][populate][farbe][fields][0]": "slug",
  "populate[projekte][populate][auswahl][populate][projekt][fields][0]": "slug",
};

/**
 * The colours and kitchens picked on the German landing. A pick points at an entry of a collection
 * and can only be saved where that entry exists in the same language, so a translation without
 * its own picks shows the German ones.
 */
async function fetchGermanPicks(slug: string) {
  const payload = await strapiGet<StrapiLandingResponse>("/api/landings", {
    "filters[slug][$eq]": slug,
    locale: DEFAULT_LOCALE,
    ...PICKS_POPULATE,
  });
  const entry = Array.isArray(payload?.data) ? payload.data[0] : payload?.data;
  return {
    colours: mapPicks(entry?.entdecken?.farben),
    projects: mapPicks(entry?.projekte?.auswahl),
  };
}

async function fetchLandingPage(slug = "home"): Promise<HomeCms | null> {
  const payload = await strapiGet<StrapiLandingResponse>("/api/landings", {
    "filters[slug][$eq]": slug,
    "populate[hero][populate][slides][populate]": "image",
    "populate[kacheln][populate][colors][populate]": "image",
    "populate[entdecken][populate][panels][populate]": "image",
    "populate[entdecken][populate][colors][populate]": "image",
    ...PICKS_POPULATE,
    "populate[ablauf][populate][steps][populate]": "image",
    "populate[faq][populate][theme]": "true",
    "populate[faq][populate][questions][populate]": "item",
    "populate[faq][populate][items]": "true",
    "populate[beratung]": "true",
    ...SEO_POPULATE,
  });
  const entry = Array.isArray(payload?.data) ? payload.data[0] : payload?.data;

  if (!entry) {
    return null;
  }

  const heroSlides = mapHeroSlides(entry.hero?.slides);
  const heroPanel = mapHeroPanel(entry.hero);
  const kacheln = mapKachelnContent(entry.kacheln);
  let entdecken = mapEntdeckenContent(entry.entdecken);
  let projekte = mapProjekteContent(entry.projekte);
  if (entry.locale && entry.locale !== DEFAULT_LOCALE && (!entdecken?.colourPicks || !projekte?.picks)) {
    const german = await fetchGermanPicks(slug);
    if (entdecken && !entdecken.colourPicks && german.colours.length) {
      entdecken = { ...entdecken, colourPicks: german.colours };
    }
    if (!projekte?.picks && german.projects.length) {
      projekte = { ...projekte, picks: german.projects };
    }
  }
  const faq = await resolveFaqBlock(entry.faq);
  const ablauf = mapProcessContent(entry.ablauf);
  const beratung = mapBeratungContent(entry.beratung);

  if (
    !heroSlides.length &&
    !heroPanel &&
    !kacheln &&
    !entdecken &&
    !faq &&
    !ablauf &&
    !beratung
  ) {
    return {
      title: entry.title?.trim(),
      slug: entry.slug?.trim(),
      seo: mapSeo(entry.seo),
      contentLocale: entry.locale,
      heroSlides: [],
      heroPanel,
      kacheln: null,
      entdecken: null,
      projekte: null,
      faq: null,
      ablauf: null,
      beratung: null,
    };
  }

  return {
    title: entry.title?.trim(),
    slug: entry.slug?.trim(),
    seo: mapSeo(entry.seo),
    contentLocale: entry.locale,
    heroSlides,
    heroPanel,
    kacheln,
    entdecken,
    projekte,
    faq,
    ablauf,
    beratung,
  };
}

export async function fetchLandingBySlug(slug: string) {
  return fetchLandingPage(slug);
}

export async function fetchHomeCms(): Promise<HomeCms> {
  const [landing, collectionFaq] = await Promise.all([
    fetchLandingPage(),
    fetchHomeFaqContent(),
  ]);

  if (landing) {
    return {
      ...landing,
      faq: landing.faq ?? collectionFaq,
    };
  }

  return {
    heroSlides: [],
    heroPanel: null,
    kacheln: null,
    entdecken: null,
    projekte: null,
    faq: collectionFaq,
    ablauf: null,
    beratung: null,
  };
}

export function flattenEntity(entry: unknown): Record<string, unknown> | null {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const row = entry as Record<string, unknown> & {
    attributes?: Record<string, unknown>;
  };

  if (row.attributes && typeof row.attributes === "object") {
    return { ...row, ...row.attributes };
  }

  return row;
}

export function flattenCollection(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value
      .map(flattenEntity)
      .filter((item): item is Record<string, unknown> => Boolean(item));
  }

  if (value && typeof value === "object" && "data" in value) {
    return flattenCollection((value as { data: unknown }).data);
  }

  return [];
}

function mapFaqTheme(entry: unknown): FaqTheme | null {
  const row = flattenEntity(entry);
  if (!row) {
    return null;
  }
  const slug = String(row.slug ?? "").trim();
  const name = String(row.name ?? "").trim();

  if (!slug || !name) {
    return null;
  }

  return {
    name,
    slug,
    description: String(row.description ?? "").trim(),
    seoTitle: String(row.seoTitle ?? "").trim() || name,
    seoDescription: String(row.seoDescription ?? "").trim(),
    seo: mapSeo(row.seo),
    contentLocale: String(row.locale ?? "").trim() || undefined,
    order: Number(row.order ?? 0) || 0,
  };
}

function mapFaqEntry(entry: unknown): FaqEntry | null {
  const row = flattenEntity(entry);
  if (!row) {
    return null;
  }
  const question = String(row.question ?? "").trim();
  const answer = String(row.answer ?? "").trim();

  if (!question || !answer) {
    return null;
  }

  return {
    slug: String(row.slug ?? "").trim() || question,
    question,
    answer,
    showOnHome: Boolean(row.showOnHome),
    order: Number(row.order ?? 0) || 0,
    themes: flattenCollection(row.themes)
      .map(mapFaqTheme)
      .filter((theme): theme is FaqTheme => Boolean(theme)),
  };
}

function mapFaqQuestionPairs(entries: unknown[]): FaqItem[] {
  return entries
    .map(mapFaqEntry)
    .filter((item): item is FaqEntry => Boolean(item))
    .map((item) => ({
      question: item.question,
      answer: item.answer,
    }));
}

function mapPickedFaqItems(questions?: unknown): FaqItem[] {
  return flattenCollection(questions).flatMap((pick) => {
    const nested = pick.item ?? pick;
    return mapFaqQuestionPairs([nested]);
  });
}

function mapCopiedFaqItems(items?: StrapiFaqItem[]): FaqItem[] {
  return (items ?? [])
    .map((item) => ({
      question: item.question?.trim() || "",
      answer: item.answer?.trim() || "",
    }))
    .filter((item) => item.question && item.answer);
}

// Strapi caps a page at 100 entries, and the FAQ has more, so read every page.
async function fetchAllFaqItems(): Promise<unknown[]> {
  const rows: unknown[] = [];
  for (let page = 1; page <= 10; page++) {
    const payload = await strapiGet<{
      data?: unknown;
      meta?: { pagination?: { pageCount?: number } };
    }>("/api/faq-items", {
      sort: "order:asc",
      populate: "themes",
      "pagination[pageSize]": "100",
      "pagination[page]": String(page),
    });
    rows.push(...flattenCollection(payload?.data));
    if (page >= (payload?.meta?.pagination?.pageCount ?? 1)) {
      break;
    }
  }
  return rows;
}

async function fetchFaqItemsByTheme(themeSlug: string): Promise<FaqItem[]> {
  const payload = await strapiGet<{ data?: unknown }>("/api/faq-items", {
    "filters[themes][slug][$eq]": themeSlug,
    sort: "order:asc",
    populate: "themes",
    "pagination[pageSize]": "50",
  });

  return mapFaqQuestionPairs(flattenCollection(payload?.data));
}

export async function resolveFaqBlock(
  data?: unknown,
): Promise<FaqContent | null> {
  const row = flattenEntity(data);
  if (!row) {
    return null;
  }

  const theme = mapFaqTheme(row.theme);
  let items = mapPickedFaqItems(row.questions);

  if (items.length === 0 && theme?.slug) {
    items = await fetchFaqItemsByTheme(theme.slug);
  }

  if (items.length === 0) {
    items = mapCopiedFaqItems(row.items as StrapiFaqItem[] | undefined);
  }

  const title = String(row.title ?? "").trim();
  const quote = String(row.quote ?? "").trim();

  if (items.length === 0 && !title && !quote && !theme) {
    return null;
  }

  return {
    eyebrow: String(row.eyebrow ?? "").trim() || "Fragen",
    title: title || "Bevor wir uns sehen",
    quote: quote || undefined,
    quoteSource: String(row.quoteSource ?? "").trim() || undefined,
    quoteEyebrow: String(row.quoteEyebrow ?? "").trim() || undefined,
    items,
  };
}

function toFaqContent(items: FaqEntry[]): FaqContent | null {
  if (items.length === 0) {
    return null;
  }

  return {
    eyebrow: "Fragen",
    title: "Bevor wir uns sehen",
    items: items.map((item) => ({
      question: item.question,
      answer: item.answer,
    })),
  };
}

export async function fetchFaqHub(): Promise<{
  themes: FaqTheme[];
  items: FaqEntry[];
}> {
  const [themePayload, itemPayload] = await Promise.all([
    strapiGet<{ data?: unknown }>("/api/faq-themes", {
      sort: "order:asc",
      "pagination[pageSize]": "100",
      ...SEO_POPULATE,
    }),
    fetchAllFaqItems(),
  ]);

  const themes = flattenCollection(themePayload?.data)
    .map(mapFaqTheme)
    .filter((theme): theme is FaqTheme => Boolean(theme))
    .sort((left, right) => left.order - right.order);

  const items = itemPayload
    .map(mapFaqEntry)
    .filter((item): item is FaqEntry => Boolean(item))
    .sort((left, right) => left.order - right.order);

  return {
    themes: themes.length > 0 ? themes : FALLBACK_FAQ_THEMES,
    items: items.length > 0 ? items : FALLBACK_FAQ_ITEMS,
  };
}

export async function fetchHomeFaqContent(): Promise<FaqContent | null> {
  const payload = await strapiGet<{ data?: unknown }>("/api/faq-items", {
    "filters[showOnHome][$eq]": "true",
    sort: "order:asc",
    populate: "themes",
    "pagination[pageSize]": "20",
  });

  const items = flattenCollection(payload?.data)
    .map(mapFaqEntry)
    .filter((item): item is FaqEntry => Boolean(item));

  return toFaqContent(
    items.length > 0 ? items : homeFaqItems(FALLBACK_FAQ_ITEMS),
  );
}

export type HeaderCms = {
  logo: string;
  /** The BEER lettering next to the logo; empty when the CMS has none. */
  wordmark: string;
  logoAlt: string;
  ctaLabel: string;
  ctaUrl: string;
  panels: MenuPanel[];
};

type StrapiMenuLink = {
  label?: string;
  url?: string;
  highlight?: boolean;
};

type StrapiMenuGroup = {
  title?: string | null;
  links?: StrapiMenuLink[];
};

type StrapiMenuTeaser = {
  caption?: string;
  alt?: string;
  url?: string;
  image?: StrapiMedia;
};

type StrapiHeaderMenu = {
  documentId?: string;
  label?: string;
  title?: string;
  url?: string;
  variant?: MenuPanel["variant"];
  intro?: string;
  order?: number;
  groups?: StrapiMenuGroup[];
  teasers?: StrapiMenuTeaser[];
};

type StrapiHeaderEntry = {
  logo?: StrapiMedia;
  wordmark?: StrapiMedia;
  logoAlt?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  menus?: StrapiHeaderMenu[];
};

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "menu"
  );
}

function mapHeaderMenus(menus: StrapiHeaderMenu[]): MenuPanel[] {
  const fallbackByLabel = new Map(
    menuPanels.map((panel) => [panel.label, panel]),
  );
  const fallbackByHref = new Map(
    menuPanels.map((panel) => [panel.href, panel]),
  );

  return menus
    .map((menu) => {
      const label = menu.label?.trim() || "";
      const fallback =
        fallbackByLabel.get(label) || fallbackByHref.get(menu.url?.trim() || "");
      const teasers = (menu.teasers ?? [])
        .map((teaser) => {
          const image = strapiResponsiveImage(teaser.image, { srcWidth: 1200 });
          return {
            href: teaser.url?.trim() || "#",
            image: image.src,
            srcSet: image.srcSet,
            caption: teaser.caption?.trim() || "",
            alt: teaser.alt?.trim() || teaser.caption?.trim() || "",
          };
        })
        .filter((teaser) => teaser.caption && teaser.image);

      return {
        id: slugify(label) || menu.documentId || "menu",
        label,
        title: menu.title?.trim() || label,
        href: menu.url?.trim() || fallback?.href || "#",
        variant: menu.variant ?? fallback?.variant ?? "slim",
        intro: menu.intro?.trim() || fallback?.intro || "",
        groups: (menu.groups ?? [])
          .map((group) => ({
            title: group.title?.trim() || undefined,
            links: (group.links ?? [])
              .map((link) => {
                const label = link.label?.trim() || "";
                return {
                  label,
                  href: pressCollectionHref(label, link.url?.trim() || "#"),
                  highlight: Boolean(link.highlight),
                };
              })
              .filter((link) => link.label),
          }))
          .filter((group) => group.links.length > 0),
        teasers: teasers.length > 0 ? teasers : fallback?.teasers,
      } satisfies MenuPanel;
    })
    .filter((panel) => panel.label && panel.groups.length > 0);
}

export async function fetchHeader(): Promise<HeaderCms | null> {
  const headerPayload = await strapiGet<{ data?: StrapiHeaderEntry }>(
    "/api/header",
    {
      "populate[logo]": "true",
      "populate[wordmark]": "true",
      "populate[menus][populate][groups][populate]": "links",
      "populate[menus][populate][teasers][populate]": "image",
    },
  );

  const header = headerPayload?.data;
  const panels = mapHeaderMenus(header?.menus ?? []);

  if (!header && panels.length === 0) {
    return null;
  }

  const logo = strapiMediaUrl(header?.logo?.url);

  return {
    logo,
    wordmark: strapiMediaUrl(header?.wordmark?.url),
    logoAlt: header?.logoAlt?.trim() || "BEER Küchenmanufaktur",
    ctaLabel: header?.ctaLabel?.trim() || "Beratung anfragen",
    ctaUrl: header?.ctaUrl?.trim() || "#beratung",
    panels: panels.length > 0 ? panels : menuPanels,
  };
}

type StrapiFooterLink = {
  label?: string;
  href?: string;
};

type StrapiFooterColumn = {
  title?: string;
  links?: StrapiFooterLink[];
  moreLabel?: string;
  moreLinks?: StrapiFooterLink[];
};

type StrapiFooterSocial = {
  label?: string;
  href?: string;
  icon?: string;
};

function pressCollectionHref(label: string, href: string) {
  if (
    href === "/ratgeber" &&
    /^(presse|press|aktuelles(?:\s*&\s*presse)?|news(?:\s*&\s*press)?)$/i.test(
      label.trim(),
    )
  ) {
    return "/presse";
  }
  return href;
}

function mapFooterLinks(links?: StrapiFooterLink[]) {
  return (links ?? [])
    .map((link) => {
      const label = link.label?.trim() || "";
      return {
        label,
        href: pressCollectionHref(label, link.href?.trim() || "#"),
      };
    })
    .filter((link) => link.label);
}

export async function fetchFooter(): Promise<FooterContent> {
  const locale = await getRequestLocale().catch(() => DEFAULT_LOCALE);
  const fallback = footerFallback(locale);
  const payload = await strapiGet<{
    data?: {
      ariaLabel?: string;
      legalAria?: string;
      socialAria?: string;
      copyright?: string;
      contactTitle?: string;
      contactLines?: string;
      columns?: StrapiFooterColumn[];
      shortcuts?: StrapiFooterLink[];
      legal?: StrapiFooterLink[];
      social?: StrapiFooterSocial[];
    };
  }>("/api/footer", {
    "populate[columns][populate][links]": "true",
    "populate[columns][populate][moreLinks]": "true",
    "populate[shortcuts]": "true",
    "populate[legal]": "true",
    "populate[social]": "true",
  });

  const entry = payload?.data;
  if (!entry) {
    return fallback;
  }

  const icons: SocialIcon[] = [
    "instagram",
    "youtube",
    "facebook",
    "pinterest",
    "houzz",
  ];
  const columns = (entry.columns ?? [])
    .map((column) => {
      const links = mapFooterLinks(column.links);
      const moreLinks = mapFooterLinks(column.moreLinks);
      return {
        title: column.title?.trim() || "",
        links,
        more:
          column.moreLabel?.trim() && moreLinks.length > 0
            ? { label: column.moreLabel.trim(), links: moreLinks }
            : undefined,
      };
    })
    .filter((column) => column.title && column.links.length > 0);

  const social = (entry.social ?? [])
    .map((item) => ({
      label: item.label?.trim() || "",
      href: item.href?.trim() || "#",
      icon: icons.includes(item.icon as SocialIcon)
        ? (item.icon as SocialIcon)
        : "instagram",
    }))
    .filter((item) => item.label && item.href);

  return {
    ariaLabel: entry.ariaLabel?.trim() || fallback.ariaLabel,
    legalAria: entry.legalAria?.trim() || fallback.legalAria,
    socialAria: entry.socialAria?.trim() || fallback.socialAria,
    copyright: entry.copyright?.trim() || fallback.copyright,
    contactTitle: entry.contactTitle?.trim() || fallback.contactTitle,
    contactLines:
      (entry.contactLines || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean).length > 0
        ? (entry.contactLines || "")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
        : fallback.contactLines,
    columns: columns.length > 0 ? columns : fallback.columns,
    shortcuts:
      mapFooterLinks(entry.shortcuts).length > 0
        ? mapFooterLinks(entry.shortcuts)
        : fallback.shortcuts,
    legal:
      mapFooterLinks(entry.legal).length > 0
        ? mapFooterLinks(entry.legal)
        : fallback.legal,
    social: social.length > 0 ? social : fallback.social,
  };
}

type StrapiBrandLogoEntry = {
  slug?: string;
  name?: string;
  logoWeiss?: boolean | null;
  logo?: StrapiMedia | null;
};

/**
 * Brand logos from the CMS (Marken: Logo, Logo weiß zeigen), in the CMS order; brands without a
 * logo are left out. The logo fields are shared between German and English, so the German entries are read.
 */
export async function fetchBrandLogos(): Promise<ApplianceBrandLogo[]> {
  const payload = await strapiGet<{ data?: StrapiBrandLogoEntry[] }>("/api/brands", {
    locale: DEFAULT_LOCALE,
    "fields[0]": "slug",
    "fields[1]": "name",
    "fields[2]": "logoWeiss",
    "populate[logo]": "true",
    sort: "order:asc",
    "pagination[pageSize]": "50",
  });
  return (payload?.data ?? [])
    .map((entry): ApplianceBrandLogo | null => {
      const slug = entry.slug?.trim() ?? "";
      const logo = strapiMediaUrl(entry.logo?.url);
      if (!slug || !logo) {
        return null;
      }
      return {
        slug,
        name: entry.name?.trim() || slug,
        logo,
        invert: Boolean(entry.logoWeiss),
      };
    })
    .filter((brand): brand is ApplianceBrandLogo => brand !== null);
}

type StrapiInstagramPost = {
  link?: string;
  beschreibung?: string | null;
  bild?: StrapiMedia | null;
};

/** The Instagram strip from the CMS single type "Instagram" (list of posts, in its order); empty without one. */
export async function fetchInstagramPosts(): Promise<InstagramPost[]> {
  const payload = await strapiGet<{ data?: { beitraege?: StrapiInstagramPost[] } }>("/api/instagram", {
    locale: DEFAULT_LOCALE,
    "populate[beitraege][populate]": "bild",
  });
  return (payload?.data?.beitraege ?? [])
    .map((entry) => ({
      // A quarter-width tile: the responsive set tops out at its own small widths there.
      ...strapiResponsiveImage(entry.bild, { srcWidth: 640 }),
      href: entry.link?.trim() ?? "",
      alt: entry.beschreibung?.trim() || entry.bild?.alternativeText?.trim() || "",
    }))
    .filter((post) => post.src && post.href);
}
