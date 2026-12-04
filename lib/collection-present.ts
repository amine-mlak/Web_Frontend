import type { Project, SitePage } from "@/lib/catalog";
import {
  collectionHub,
  type CollectionBranch,
  type CollectionHubCopy,
  type CollectionHubId,
} from "@/lib/collection-hubs";
import { cmsLarge } from "@/lib/beer-photos";
import { HUB_VISIT, houseSrc } from "@/lib/house-photos";
import { devPhoto, isStockPhoto, resolveDevImage } from "@/lib/dev-images";
import { kitchenPhotos } from "@/lib/kitchen-photos";
import type { Locale } from "@/lib/i18n";

export type CollectionFact = {
  value: string;
  label: string;
};

export type CollectionLook = {
  src: string;
  alt: string;
  caption: string;
};

export type PresentedBranch = CollectionBranch & {
  kicker: string;
  points: string[];
  caption: string;
  imageB: string;
  imageC: string;
  hex?: string;
  /** Overview pages: a real project in this topic and how many projects carry it. */
  cover?: string;
  count?: number;
  imageSrcSet?: string;
  /** A link under the point, set on the point in the CMS (link text and target). */
  link?: { href: string; label: string };
};

export type HubCrumb = {
  href: string;
  label: string;
};

export type PresentedHub = Omit<CollectionHubCopy, "branches"> & {
  id?: CollectionHubId;
  parentHref?: string;
  parentLabel?: string;
  crumbs?: HubCrumb[];
  hex?: string;
  locale: Locale;
  statementImage: string;
  statementImageB: string;
  closeImage: string;
  ledgerImage: string;
  visitImage: string;
  filmstrip: CollectionLook[];
  facts: CollectionFact[];
  ledgerLine: string;
  looks: CollectionLook[];
  branches: PresentedBranch[];
  visitPlace: string;
  visitLine: string;
  visitNote: string;
  priceLine: string;
  placeLine: string;
  ueberschrift?: string;
  lesetext?: string;
};

const OFFSET: Record<CollectionHubId, number> = {
  kuechen: 0,
  material: 13,
  geraete: 26,
  moebel: 39,
  projekte: 52,
  regionen: 65,
  marken: 5,
  ratgeber: 18,
  planen: 31,
  ueber: 44,
};

const POINTS_DE: Record<string, string[]> = {
  Küchenformen: ["Zeile, wenn der Raum schmal ist", "L und U nur mit echten Laufwegen", "Insel nie um ihrer selbst willen"],
  Küchenstile: ["Haltung des Hauses, nicht des Jahres", "Modern heißt präzise, nicht kalt", "Holz als Material, nicht als Kostüm"],
  Küchenfarben: ["Farbe am Muster, unter Tageslicht", "Schwarz braucht ein Gegengewicht", "Salbei zwischen Landhaus und Moderne"],
  Kücheninseln: ["Nur mit Wegen darum herum", "Technik unter der Platte mitdenken", "Sitzkante mit Beinfreiheit"],
  "Besondere Küchen": ["Raster endet an der Nische", "Raumhoch ohne Staubkante", "Grifflos, wenn die Öffnung stimmt"],
  Fronten: ["Matt, seidenmatt, Holzsicht", "Lack, den man nicht poliert", "Fenix, wo Finger stören würden"],
  Arbeitsplatten: ["Stein als Unikat", "Keramik mit ehrlicher Kante", "Holz, das Öl will"],
  Innenleben: ["Vollauszüge vor der Front", "Ecken, die man erreicht", "Vorrat, der den Alltag trägt"],
  "Spüle & Armatur": ["Mit der Platte gezeichnet", "Quooker als Tank, nicht als Nachtrag", "Unterbau, der sitzt"],
  Kochen: ["Induktion, Gas, unsichtbar", "Abzug in der Platte, wenn die Esse stört", "Korpus und Kabel zuerst"],
  "Backen & Dämpfen": ["Ofen auf Griffhöhe", "Dampf mit Wasseranschluss", "Wärmeschublade nur wenn sie arbeitet"],
  Kälte: ["Nische und Lüftung zuerst", "Vollintegriert oder als Schrank", "Die Tür kommt zuletzt"],
  Spülen: ["Vollintegriert neben der Spüle", "Knock-to-open an griffloser Front", "Anschluss im Aufmaß"],
  Extra: ["Kaffee auf Augenhöhe", "Nur was der Alltag trägt", "Wasser und Ablauf gezeichnet"],
  Einbauschränke: ["Nischen und Dachschrägen", "Ganze Wände im Flur", "Innen nach Bedarf eingeteilt"],
  "Ankleiden & Garderoben": ["Begehbare Ankleiden", "Garderoben mit Sitzbank", "Schuhschränke mit Auszügen"],
  "Tische & Bänke": ["Esstische aus Massivholz", "Bänke an Wand und Insel", "Länge nach dem Raum"],
  Wohnmöbel: ["Wohnwände mit Regalen", "Raumteiler", "Arbeitsplätze"],
  Badmöbel: ["Waschtische nach Maß", "Hochschränke für Handtücher", "Holz wie in der Küche"],
  München: ["Ausstellung in Wolfersdorf", "Aufmaß in der Stadt", "Montage durch uns"],
  Freising: ["Kurzer Weg zur Ausstellung", "Oft der erste Termin", "Manufaktur vor der Haustür"],
  Erding: ["Östlich von München", "Bestand und Neubau", "Aufmaß vor Ort"],
  Pfaffenhofen: ["Nördlich ins Landkreisgebiet", "Ohne Filiale vor Ort", "Weg, der zur Werkstatt trägt"],
  Kosten: ["Kein Prospektpreis", "Stein, Maß, Zeit", "Rahmen im Erstgespräch"],
  Planung: ["Gespräch, Aufmaß, Freigabe", "Visualisierung ist Annäherung", "Verbindlich nach dem Maß"],
  "Geräte & Technik": ["Abzug oder Esse", "Leistung ehrlich benennen", "Offene Räume brauchen Luft"],
  Fragen: ["Termin zu früh?", "Pinterest erlaubt", "Der erste Schritt kostet nichts"],
  "Ausstellung Wolfersdorf": ["Muster unter Tageslicht", "Gebaute Details", "Mit Termin"],
  "Beratung & Termin": ["Bilder statt Plan", "Kurze Schritte", "Dann vor Ort"],
  Unterlagen: ["Kein dicker Katalog", "Was Sie brauchen, schicken wir", "Oder Sie holen es"],
  "Vorher klären": ["Vier, fünf Fragen", "Danach das Gespräch", "Zeichnen tun wir später"],
  Werkstatt: ["Jedes Element als Einzelstück", "Aufmaß, Fertigung, Montage", "Eine Verantwortung"],
  "Wenige Aufträge": ["Kapazität ist Qualität", "Keine Serie nebenan", "Zeit in der Manufaktur"],
  "Referenzen, nicht Hallen": ["Was wir zeigen, steht", "Ort, Jahr, Stein, Gerät", "Kein Showraum aus der Halle"],
  Regionen: ["Ausstellung in Wolfersdorf", "München und Umland", "Bis etwa 200 Kilometer"],
};

const POINTS_EN: Record<string, string[]> = {
  Layouts: ["Galley when the room is narrow", "L and U only with real paths", "Never an island for its own sake"],
  Styles: ["The house sets the tone", "Modern means precise, not cold", "Wood as material, not costume"],
  Colours: ["Colour on a sample, in daylight", "Black needs a counterweight", "Sage between country and modern"],
  Islands: ["Only with paths around it", "Kit thought through under the top", "Seating with knee room"],
  "Particular kitchens": ["The grid ends at the niche", "Full height without a dust shelf", "Handleless if the opening works"],
  Fronts: ["Matt, silk, wood face", "Lacquer you do not polish to a shine", "Fenix where fingerprints would shout"],
  Worktops: ["Stone as a one-off", "Ceramic with an honest edge", "Wood that wants oil"],
  Interiors: ["Full-extension before the front", "Corners you can reach", "Stores that carry the day"],
  "Sink & tap": ["Drawn with the top", "Quooker as a tank, not an afterthought", "Undermount that sits"],
  Cooking: ["Induction, gas, unseen", "Downdraft if a hood spoils the view", "Carcass and cable first"],
  "Baking & steam": ["Oven at hand height", "Steam with a water feed", "Warming drawer only if it works"],
  Cold: ["Niche and ventilation first", "Fully integrated or as a cabinet", "The door comes last"],
  "Washing up": ["Fully integrated by the sink", "Knock-to-open on a handleless front", "Services in the survey"],
  Extra: ["Coffee at eye height", "Only what the day will use", "Water and waste drawn in"],
  "Built-in cupboards": ["Recesses and roof slopes", "Whole walls in the hall", "Inside fitted to what it holds"],
  "Dressing rooms & hallways": ["Walk-in dressing rooms", "Hallway wardrobes with a bench", "Shoe cupboards with pull-outs"],
  "Tables & benches": ["Dining tables in solid wood", "Benches at the wall or island", "Length to suit the room"],
  "Living-room furniture": ["Wall units with shelves", "Room dividers", "Desks"],
  "Bathroom furniture": ["Vanities to measure", "Tall cupboards for towels", "The same wood as the kitchen"],
  Munich: ["Showroom in Wolfersdorf", "Survey in the city", "Fitting by us"],
  Freising: ["Short path to the showroom", "Often the first appointment", "Workshop at the door"],
  "Wolfersdorf showroom": ["Samples in daylight", "Built details", "By appointment"],
  "Advice & appointment": ["Pictures, not a plan", "Short steps", "Then on site"],
  Papers: ["No thick catalogue", "We send what you need", "Or you collect it"],
  "Clear first": ["Four or five questions", "Then the conversation", "Drawing comes later"],
  "The shop": ["Every element a one-off", "Survey, making, fitting", "One responsibility"],
  "Few commissions": ["Capacity is quality", "No series next door", "Time in the workshop"],
  "References, not halls": ["What we show stands", "Place, year, stone, kit", "No hall show kitchen"],
  Cost: ["No brochure figure", "Stone, measure, time", "A frame in the first talk"],
  Planning: ["Talk, survey, approval", "A visualisation is an approach", "Binding after the measure"],
  Appliances: ["Downdraft or hood", "Name the performance honestly", "Open rooms need air"],
  Questions: ["Appointment too early?", "Pinterest is allowed", "The first step costs nothing"],
};

const FALLBACK_POINTS: Record<Locale, string[]> = {
  de: ["Auf Maß gezeichnet", "In Wolfersdorf gefertigt", "Vor Ort montiert"],
  en: ["Drawn to measure", "Made in Wolfersdorf", "Fitted on site"],
};

const FACTS: Record<Locale, Record<CollectionHubId | "default", CollectionFact[]>> = {
  de: {
    default: [
      { value: "Wolfersdorf", label: "Manufaktur" },
      { value: "Auf Maß", label: "Kein Raster" },
      { value: "Wenige", label: "Aufträge im Jahr" },
      { value: "~200 km", label: "um München" },
    ],
    kuechen: [
      { value: "Unikat", label: "Jedes Stück" },
      { value: "Aufmaß", label: "vor der Bestellung" },
      { value: "Werkstatt", label: "Wolfersdorf" },
      { value: "Stein", label: "nicht Folie" },
    ],
    material: [
      { value: "Muster", label: "unter Tageslicht" },
      { value: "Stein", label: "als Unikat" },
      { value: "Lack", label: "matt, nicht Hochglanz" },
      { value: "Auszug", label: "stiller als die Front" },
    ],
    geraete: [
      { value: "Frei", label: "keine Vertragsküche" },
      { value: "Nische", label: "vor dem Gerät" },
      { value: "Blick", label: "ohne erzwungene Esse" },
      { value: "Griffhöhe", label: "wo der Alltag sitzt" },
    ],
    moebel: [
      { value: "Maß", label: "vor dem System" },
      { value: "Holz", label: "derselben Werkstatt" },
      { value: "Nische", label: "Schräge, Füllung" },
      { value: "Haus", label: "nicht Katalog" },
    ],
    projekte: [
      { value: "Ort", label: "kein Hallenlook" },
      { value: "Jahr", label: "gebaut, nicht gestellt" },
      { value: "Stein", label: "und Gerät genannt" },
      { value: "Wenige", label: "vollständig gezeigt" },
    ],
    regionen: [
      { value: "Wolfersdorf", label: "Ausstellung" },
      { value: "München", label: "Aufmaß in der Stadt" },
      { value: "200 km", label: "um München" },
      { value: "Wir", label: "montieren selbst" },
    ],
    marken: [
      { value: "BEER", label: "der Korpus" },
      { value: "Frei", label: "die Gerätewahl" },
      { value: "Aufgabe", label: "nicht das Logo" },
      { value: "Nische", label: "entscheidet mit" },
    ],
    ratgeber: [
      { value: "Wenig", label: "Texte, klare Fragen" },
      { value: "Kein", label: "Prospektpreis" },
      { value: "Erst", label: "lesen, dann kommen" },
      { value: "Gespräch", label: "am Haus, nicht an Basics" },
    ],
    planen: [
      { value: "Gespräch", label: "kostenlos" },
      { value: "Aufmaß", label: "macht verbindlich" },
      { value: "Freigabe", label: "vor der Fertigung" },
      { value: "Montage", label: "durch uns" },
    ],
    ueber: [
      { value: "Haltung", label: "keine Kette" },
      { value: "Eine", label: "Werkstatt" },
      { value: "Wenige", label: "Küchen im Jahr" },
      { value: "Maß", label: "Stein, Zeit" },
    ],
  },
  en: {
    default: [
      { value: "Wolfersdorf", label: "Workshop" },
      { value: "To measure", label: "No grid" },
      { value: "Few", label: "commissions a year" },
      { value: "~200 km", label: "around Munich" },
    ],
    kuechen: [
      { value: "One-off", label: "every piece" },
      { value: "Survey", label: "before the order" },
      { value: "Workshop", label: "Wolfersdorf" },
      { value: "Stone", label: "not foil" },
    ],
    material: [
      { value: "Samples", label: "in daylight" },
      { value: "Stone", label: "as a one-off" },
      { value: "Lacquer", label: "matt, not gloss" },
      { value: "Drawer", label: "quieter than the front" },
    ],
    geraete: [
      { value: "Free", label: "no tied brands" },
      { value: "Niche", label: "before the appliance" },
      { value: "View", label: "without a forced hood" },
      { value: "Hand height", label: "where the day sits" },
    ],
    moebel: [
      { value: "Measure", label: "before a system" },
      { value: "Wood", label: "from the same shop" },
      { value: "Niche", label: "slope, fill" },
      { value: "House", label: "not a catalogue" },
    ],
    projekte: [
      { value: "Place", label: "not a hall look" },
      { value: "Year", label: "built, not staged" },
      { value: "Stone", label: "and kit named" },
      { value: "Few", label: "shown in full" },
    ],
    regionen: [
      { value: "Wolfersdorf", label: "showroom" },
      { value: "Munich", label: "survey in the city" },
      { value: "200 km", label: "around Munich" },
      { value: "Us", label: "fitting ourselves" },
    ],
    marken: [
      { value: "BEER", label: "the carcass" },
      { value: "Free", label: "the choice of kit" },
      { value: "Task", label: "not the logo" },
      { value: "Niche", label: "decides with us" },
    ],
    ratgeber: [
      { value: "Few", label: "texts, clear questions" },
      { value: "No", label: "brochure price" },
      { value: "Read", label: "then come" },
      { value: "Talk", label: "about the house" },
    ],
    planen: [
      { value: "Talk", label: "is free" },
      { value: "Survey", label: "makes it binding" },
      { value: "Approval", label: "before making" },
      { value: "Fitting", label: "by us" },
    ],
    ueber: [
      { value: "Stance", label: "not a chain" },
      { value: "One", label: "workshop" },
      { value: "Few", label: "kitchens a year" },
      { value: "Measure", label: "stone, time" },
    ],
  },
};

const LOOK_CAPTION: Record<Locale, Partial<Record<CollectionHubId, string[]>> & { default: string[] }> = {
  de: {
    default: ["Eiche, geölt", "Stein, Unikat", "Front, matt", "Kante, Maß", "Griff, still", "Licht aus dem Haus"],
    material: ["Lack, seidenmatt", "Maserung, echt", "Kante, Stein", "Auszug, still", "Fuge, präzise", "Muster, Tageslicht"],
    geraete: ["Platte, Abzug", "Ofen, Griffhöhe", "Nische zuerst", "Vollintegriert", "Kabel im Aufmaß", "Blick ohne Esse"],
    moebel: ["Holz derselben Werkstatt", "Nische, Füllung", "Kante der Küche", "Länge nach dem Raum", "Kein Katalog", "Einbau, nicht Wand"],
    projekte: ["Ort, genannt", "Jahr, gebaut", "Stein und Gerät", "Kein Hallenlook", "Wege gezeichnet", "Haus, nicht Pose"],
    regionen: ["Wolfersdorf", "München, Aufmaß", "Freising, nah", "Erding, Bestand", "Landkreis, Weg", "Umland, Montage"],
  },
  en: {
    default: ["Oak, oiled", "Stone, one-off", "Front, matt", "Edge, measure", "Handle, quiet", "Light from the house"],
    material: ["Lacquer, silk", "Grain, true", "Stone edge", "Drawer, quiet", "Joint, precise", "Sample, daylight"],
    geraete: ["Top, downdraft", "Oven, hand height", "Niche first", "Fully integrated", "Cable in the survey", "View without a hood"],
    moebel: ["Wood from the same shop", "Niche, fill", "Kitchen edge", "Length from the room", "No catalogue", "Built-in, not a wall"],
    projekte: ["Place, named", "Year, built", "Stone and kit", "No hall look", "Paths drawn", "House, not a pose"],
    regionen: ["Wolfersdorf", "Munich, survey", "Freising, near", "Erding, existing", "The district", "Region, fitting"],
  },
};

const FILM_CAPTION: Record<Locale, string[]> = {
  de: ["Insel, nur mit Wegen", "Holz gegen Stein", "Licht aus dem Haus", "Alltag, nicht Pose"],
  en: ["Island, only with paths", "Wood against stone", "Light from the house", "Everyday, not a pose"],
};

const LEDGER_LINE: Record<Locale, string> = {
  de: "Wenige Küchen im Jahr — jede als Unikat, in einer Werkstatt, für Häuser die das tragen.",
  en: "Few kitchens a year — each a one-off, in one workshop, for houses that can carry it.",
};

const VISIT: Record<Locale, { place: string; line: string; note: string }> = {
  de: {
    place: "Ausstellung Wolfersdorf",
    line: "Badendorf 6 · 85395 Wolfersdorf bei Freising",
    note: "Muster, Kanten, Licht. Mit Termin. Das Erstgespräch ist kostenlos.",
  },
  en: {
    place: "Wolfersdorf showroom",
    line: "Badendorf 6 · 85395 Wolfersdorf near Freising",
    note: "Samples, edges, light. By appointment. The first talk is free.",
  },
};

function pointsFor(title: string, locale: Locale) {
  const pack = locale === "en" ? POINTS_EN : POINTS_DE;
  return pack[title] ?? FALLBACK_POINTS[locale];
}

function lookCaptions(id: CollectionHubId, locale: Locale) {
  const pack = LOOK_CAPTION[locale];
  return pack[id] ?? pack.default;
}

export function presentHub(
  id: CollectionHubId,
  locale: Locale,
  branches?: CollectionBranch[],
  page?: SitePage | null,
  /** Real projects whose photos fill the hub (kitchen hubs); without them the old pool is used. */
  projects: Project[] = [],
): PresentedHub {
  const raw = collectionHub(id, locale);
  const cms = page && (!page.contentLocale || page.contentLocale === locale) ? page : undefined;
  const copy: CollectionHubCopy = cms
    ? {
        ...raw,
        eyebrow: cms.eyebrow || raw.eyebrow,
        title: cms.seitentitel || raw.title,
        // With a CMS title the emphasis is the CMS one too, even when it is empty.
        emphasis: cms.seitentitel ? cms.betonung || "" : raw.emphasis,
        lede: cms.intro || raw.lede,
        statement: cms.aussage || raw.statement,
        statementNote: cms.hinweis || raw.statementNote,
        // Quotes come only from the CMS, where someone enters a real one with its real source.
        quote: cms.zitat || "",
        quoteSource: cms.zitat ? cms.zitatQuelle || "" : "",
        ctaLabel: cms.ctaLabel || raw.ctaLabel,
        ctaHref: cms.ctaUrl || raw.ctaHref,
        closeTitle: cms.schlussTitel || raw.closeTitle,
        closeText: cms.schlussText || raw.closeText,
        heroImage: cms.image ? cmsLarge(cms.image, 3840) : raw.heroImage,
        heroAlt: (cms.image && cms.imageAlt) || raw.heroAlt,
        heroCredit: cms.image ? cms.imageCredit : undefined,
      }
    : { ...raw, quote: "", quoteSource: "" };
  const source = branches && branches.length > 0 ? branches : copy.branches;
  const start = OFFSET[id];
  const pool = (n: number, width?: number) => devPhoto(start + n, width);
  const photo = projects.length > 0 ? kitchenPhotos(projects, projects, pool) : pool;
  const captions = lookCaptions(id, locale);
  const visit = VISIT[locale];

  const presented: PresentedBranch[] = source.map((branch, index) => ({
    ...branch,
    image: resolveDevImage(branch.image, photo(16 + index * 3, 1920)),
    imageB: photo(17 + index * 3, 1920),
    imageC: photo(18 + index * 3, 1600),
    kicker: String(index + 1).padStart(2, "0"),
    points: pointsFor(branch.title, locale),
    caption: captions[index % captions.length] ?? branch.title,
    alt: branch.alt || branch.title,
  }));

  const heroFromCms = source.find((branch) => branch.image && !isStockPhoto(branch.image))
    ?.image;

  return {
    ...copy,
    id,
    locale,
    // A photo chosen on the CMS page wins; otherwise the first branch's own photo.
    heroImage: cms?.image
      ? copy.heroImage
      : cmsLarge(resolveDevImage(heroFromCms || copy.heroImage, photo(0, 3840)), 3840),
    statementImage: photo(1, 2560),
    statementImageB: photo(2, 1920),
    closeImage: photo(3, 2560),
    ledgerImage: photo(4, 1920),
    visitImage: HUB_VISIT[id] ? houseSrc(HUB_VISIT[id], 1920) : photo(5, 1920),
    filmstrip: [0, 1, 2, 3].map((slot) => ({
      src: photo(6 + slot, 1920),
      alt: copy.title,
      caption: FILM_CAPTION[locale][slot] ?? copy.title,
    })),
    facts: cms?.stichworte?.length
      ? cms.stichworte.map((item) => ({ value: item.wert, label: item.zeile }))
      : FACTS[locale][id] ?? FACTS[locale].default,
    ledgerLine: LEDGER_LINE[locale],
    looks: captions.map((caption, slot) => ({
      src: photo(10 + slot, 1600),
      alt: caption,
      caption,
    })),
    branches: presented,
    heroAlt: copy.heroAlt,
    visitPlace: visit.place,
    visitLine: visit.line,
    visitNote: visit.note,
    priceLine:
      locale === "en"
        ? "The first conversation is free."
        : "Das Erstgespräch ist kostenlos.",
    placeLine:
      locale === "en"
        ? "Wolfersdorf · Freising · Munich"
        : "Wolfersdorf · Freising · München",
  };
}
