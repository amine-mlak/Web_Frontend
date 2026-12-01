import { strapiGet, strapiMediaUrl, type StrapiMedia } from "@/lib/strapi";

/**
 * The page /inspiration in the layout of BEER's template. Its content is the single entry
 * "Inspiration" in the CMS; kitchens are picked from the Referenzküchen and bring their own photos.
 * While the CMS has no such entry (or it is not published), the texts of the template stand in.
 */

export type InspirationIdea = { title: string; text: string; project: string; tone: "hell" | "dunkel" | "greige" };
export type InspirationContent = {
  head: { line: string; title: string; emphasis: string; text: string; button: string };
  headProjects: string[];
  motion: { eyebrow: string; title: string; emphasis: string; text: string };
  /** Addresses of the films; the first is the large one. Empty: placeholders. */
  films: string[];
  bandProject: string;
  ideas: InspirationIdea[];
  quote: string;
  quoteSource: string;
  questionsTitle: string;
  questionsEmphasis: string;
  questions: { q: string; a: string }[];
  closing: { title: string; emphasis: string; text: string; buttonLabel: string; buttonHref: string };
};

export const INSPIRATION_FALLBACK: InspirationContent = {
  head: {
    line: "Küche planen · Inspiration",
    title: "Noch keine Idee?",
    emphasis: "Perfekt.",
    text: "Die meisten unserer Kunden starten genau hier: mit Bildern statt Plänen. Schauen Sie sich um – der Rest ergibt sich im Gespräch.",
    button: "Ideen ansehen",
  },
  headProjects: [
    "pure-nature-eichenwand-lange-insel",
    "runde-insel-eichenstaebe-stein",
    "salbei-schrankwand-lange-insel",
    "eichenlamellen-ziegelgewoelbe",
    "taubenblau-messinggriffe-insel",
    "muenchen-weiss-grifflos",
  ],
  motion: {
    eyebrow: "Inspiration in Bewegung",
    title: "Ideen, die man",
    emphasis: "sehen muss.",
    text: "Fotos zeigen die Oberfläche, Bewegtbild zeigt das Gefühl: Licht, Material und Details unserer Küchen – lassen Sie sich treiben und merken Sie sich, was hängen bleibt.",
  },
  films: [],
  bandProject: "greige-schwarzer-stein-vorkueche",
  ideas: [
    {
      title: "Wenn Kochen und Wohnen zusammenrücken",
      text: "Eine Insel als Mittelpunkt – zum Kochen, Arbeiten, Reden. Für alle, die selten allein in der Küche stehen.",
      project: "greige-schwarzer-stein-vorkueche",
      tone: "hell",
    },
    {
      title: "Alles da, nichts zu sehen",
      text: "Hinter einer ruhigen Front verschwindet die ganze Technik – und eine begehbare Speisekammer. Für Ordnungsliebende.",
      project: "taubenblau-messinggriffe-insel",
      tone: "dunkel",
    },
    {
      title: "Charakter statt Katalog",
      text: "Alteiche, schwarzer Stahl, offene Regale: eine Küche, die nach zehn Jahren besser aussieht als am ersten Tag.",
      project: "stahlkueche-altholz",
      tone: "greige",
    },
  ],
  quote: "Sie müssen nicht wissen, was Sie wollen. Sie müssen nur wissen, was Ihnen gefällt – den Rest sortieren wir gemeinsam.",
  quoteSource: "Aus dem ersten Gespräch in unserer Ausstellung Freising",
  questionsTitle: "Was viele",
  questionsEmphasis: "zuerst fragen",
  questions: [
    {
      q: "Ich weiß noch gar nicht, was ich will – ist ein Termin zu früh?",
      a: "Im Gegenteil. Am Anfang geht es nur um Bilder, Gewohnheiten und Ihr Budget. Einen Plan brauchen Sie dafür nicht – den machen wir.",
    },
    {
      q: "Kann ich fertige Küchen anschauen und anfassen?",
      a: "Ja. In der Ausstellung Freising stehen komplette Küchen samt Materialmustern – Fronten öffnen, Oberflächen fühlen, Auszüge testen ausdrücklich erwünscht.",
    },
    {
      q: "Darf ich mit Pinterest-Bildern kommen?",
      a: "Unbedingt. Screenshots sagen mehr als jede Beschreibung. Wir übersetzen daraus Material, Maß und Technik – und sagen ehrlich, was in Ihrem Raum funktioniert.",
    },
    {
      q: "Was kostet der erste Schritt?",
      a: "Nichts. Erstgespräch, Ideensammlung und eine erste Einschätzung zu Budget und Zeitrahmen sind kostenlos und unverbindlich.",
    },
  ],
  closing: {
    title: "Sammeln Sie Ideen –",
    emphasis: "wir machen daraus eine Küche.",
    text: "Unverbindlich, ohne Grundriss, ohne Vorwissen: Zeigen Sie uns Ihre Lieblingsbilder, wir zeigen Ihnen, was möglich ist.",
    buttonLabel: "Ideengespräch vereinbaren",
    buttonHref: "/kontakt#termin",
  },
};

type Slugged = { slug?: string } | null;
type CmsInspiration = {
  kopf?: { zeile?: string; titel?: string; betonung?: string; text?: string; buttonLabel?: string } | null;
  kopfKuechen?: Slugged[];
  bewegung?: { eyebrow?: string; title?: string; emphasis?: string; text?: string } | null;
  filme?: StrapiMedia[] | null;
  bandKueche?: Slugged;
  ideen?: { titel?: string; text?: string; flaeche?: string; kueche?: Slugged }[];
  zitat?: string;
  zitatQuelle?: string;
  fragenTitel?: string;
  fragenBetonung?: string;
  fragen?: { frage?: string; antwort?: string }[];
  schluss?: { title?: string; emphasis?: string; text?: string; buttonLabel?: string; buttonHref?: string } | null;
};

const TONES = ["hell", "dunkel", "greige"] as const;

export async function fetchInspiration(): Promise<InspirationContent> {
  const fallback = INSPIRATION_FALLBACK;
  const payload = await strapiGet<{ data?: CmsInspiration | null }>("/api/inspiration", {
    "populate[kopf]": "true",
    "populate[kopfKuechen][fields][0]": "slug",
    "populate[bewegung]": "true",
    "populate[filme]": "true",
    "populate[bandKueche][fields][0]": "slug",
    "populate[ideen][populate][kueche][fields][0]": "slug",
    "populate[fragen]": "true",
    "populate[schluss]": "true",
  });
  const data = payload?.data;
  if (!data?.kopf?.titel?.trim()) return fallback;

  const slugs = (data.kopfKuechen ?? []).flatMap((item) => (item?.slug ? [item.slug] : []));
  const ideas = (data.ideen ?? []).flatMap((item): InspirationIdea[] => {
    const title = item.titel?.trim();
    const project = item.kueche?.slug;
    if (!title || !project) return [];
    const tone = TONES.find((value) => value === item.flaeche) ?? "hell";
    return [{ title, text: item.text?.trim() ?? "", project, tone }];
  });
  const questions = (data.fragen ?? []).flatMap((item) =>
    item.frage?.trim() && item.antwort?.trim() ? [{ q: item.frage.trim(), a: item.antwort.trim() }] : [],
  );
  const closing = data.schluss?.title?.trim()
    ? {
        title: data.schluss.title.trim(),
        emphasis: data.schluss.emphasis?.trim() ?? "",
        text: data.schluss.text?.trim() ?? "",
        buttonLabel: data.schluss.buttonLabel?.trim() || fallback.closing.buttonLabel,
        buttonHref: data.schluss.buttonHref?.trim() || fallback.closing.buttonHref,
      }
    : fallback.closing;

  return {
    head: {
      line: data.kopf.zeile?.trim() ?? "",
      title: data.kopf.titel.trim(),
      emphasis: data.kopf.betonung?.trim() ?? "",
      text: data.kopf.text?.trim() ?? "",
      button: data.kopf.buttonLabel?.trim() || fallback.head.button,
    },
    headProjects: slugs.length ? slugs : fallback.headProjects,
    motion: data.bewegung?.title?.trim()
      ? {
          eyebrow: data.bewegung.eyebrow?.trim() ?? "",
          title: data.bewegung.title.trim(),
          emphasis: data.bewegung.emphasis?.trim() ?? "",
          text: data.bewegung.text?.trim() ?? "",
        }
      : fallback.motion,
    films: (data.filme ?? []).flatMap((film) => {
      const url = strapiMediaUrl(film?.url);
      return url ? [url] : [];
    }),
    bandProject: data.bandKueche?.slug || fallback.bandProject,
    ideas: ideas.length ? ideas : fallback.ideas,
    quote: data.zitat?.trim() || fallback.quote,
    quoteSource: data.zitat?.trim() ? (data.zitatQuelle?.trim() ?? "") : fallback.quoteSource,
    questionsTitle: data.fragenTitel?.trim() || fallback.questionsTitle,
    questionsEmphasis: data.fragenTitel?.trim() ? (data.fragenBetonung?.trim() ?? "") : fallback.questionsEmphasis,
    questions: questions.length ? questions : fallback.questions,
    closing,
  };
}
