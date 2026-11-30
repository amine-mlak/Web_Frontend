import type { Metadata } from "next";
import FarbenWahl, { type FarbWahl } from "@/components/beispiel/FarbenWahl";
import KollektionStreifenReihe from "@/components/beispiel/KollektionStreifen";
import { BeispielFooter, BeispielHeader } from "@/components/beispiel/Rahmen";
import SlideRow from "@/components/beispiel/SlideRow";
import StartHero from "@/components/beispiel/StartHero";
import { blackPill, body, eyebrow, h2, kursiv, plain, quietLink, wide, wrap } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { fetchKitchenTopics, fetchProjects } from "@/lib/catalog-api";
import { projectHref, type Project } from "@/lib/catalog";
import { PLANNER_HREF, TERMIN_HREF } from "@/lib/cta";
import { fetchHomeCms } from "@/lib/strapi";

/**
 * Example only, not linked anywhere: the start page after BEER's change list of 26 Nov 2026.
 * The opening is the one of today's start page with new words; the Küchenwelten cards give way
 * to "BEER Collection entdecken" and "Farben"; the references are a row of five. Everything is
 * read from the CMS as it is; what the CMS does not hold yet stands below as stand-in data.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Startseite nach der Änderungsliste von BEER",
  robots: { index: false, follow: false },
};

/**
 * STAND-IN DATA, not in the CMS yet: the BEER Collection with its three price classes. The
 * frames are those of BEER-54; BEER sends the final texts. The photos are picked by hand and say
 * nothing about which class a kitchen belongs to (that list is still to come).
 */
const KOLLEKTION = [
  {
    id: "collection",
    name: "BEER Collection",
    line: "Drei Kollektionen, eine Werkstatt",
    text: "Jede BEER Küche wird in Wolfersdorf geplant und gebaut. Pure, Pro und Premium unterscheiden sich in Auswahl, Material und Preisrahmen.",
    foto: "eichenlamellen-ziegelgewoelbe",
    linkLabel: "Beispiele aus allen Kollektionen ansehen",
  },
  {
    id: "pure",
    name: "Pure",
    line: "15.000 bis 25.000 Euro",
    text: "Die Schreinerküche nach Maß mit bewusst kleiner Auswahl: drei Fronten, drei Arbeitsplatten, drei Griffe.",
    foto: "muenchen-weiss-grifflos",
    linkLabel: "Beispiele der Kollektion Pure ansehen",
  },
  {
    id: "pro",
    name: "Pro",
    line: "22.000 bis 50.000 Euro",
    text: "Unsere Manufaktur-Kollektion: freie Maße, große Material- und Farbauswahl, individuelle Details. Die meisten BEER Küchen entstehen hier.",
    foto: "greige-schwarzer-stein-vorkueche",
    linkLabel: "Beispiele der Kollektion Pro ansehen",
  },
  {
    id: "premium",
    name: "Premium",
    line: "ab 45.000 Euro",
    text: "Alles aus Pro, dazu Sonderkonstruktionen, Messing, Edelstahl und Schwarzstahl, Arbeitsplatten auf Gehrung oder mit Bruchkante.",
    foto: "runde-insel-eichenstaebe-stein",
    linkLabel: "Beispiele der Kollektion Premium ansehen",
  },
];

/**
 * STAND-IN DATA: the CMS has no colour page for greige yet, and "Alle Farben" is no colour of
 * its own. White and black come from their colour pages.
 */
const GREIGE = {
  name: "Greige Küchen",
  text: "Zwischen Grau und Beige: ruhig, warm und gut mit Holz und Stein zu verbinden.",
  color: "#CDC3B4",
  foto: "greige-u-form-holzdecke",
};
const ALLE_FARBEN = {
  name: "Alle Farben",
  text: "Salbeigrün, Blau und viele weitere: alle Küchenfarben im Überblick.",
  color: "#9EAE92",
  split: "#40566F",
  foto: "salbei-schrankwand-lange-insel",
};

/** Projects picked by hand for the example: the five of the row. */
const REFERENZEN = [
  "pure-nature-eichenwand-lange-insel",
  "salbei-schrankwand-lange-insel",
  "schwarz-gas-eichenstufen-insel",
  "runde-insel-eichenstaebe-stein",
  "koenigsblau-landhaus-leder",
];

/**
 * BEER's Google profile as read on 26 Nov 2026. The site has no connection to Google yet, so the
 * two figures are typed in, and the reviews are four from the profile, word for word as their
 * authors wrote them.
 */
const GOOGLE = {
  rating: "5,0",
  count: 175,
  href: "https://www.google.com/maps?cid=14286197608992594529",
};

const BEWERTUNGEN = [
  {
    name: "Sabrina Gath",
    text: [
      "Wir haben uns bewusst für Beer-Küchen entschieden. Eine individuell gestaltete Küche, genau nach unserem Geschmack! Ein absolutes Raumwunder, da jeder Zentimeter verplant wurde!",
      "Vielen Dank an das Team und vor allem an Herrn Pecho, der all seine Erfahrung einbrachte und uns somit unsere Traumküche umgesetzt hat! Kann man nur weiter empfehlen! Herzlichsten Dank",
    ],
  },
  {
    name: "Rudolf Huber",
    text: [
      "Wir sind echt begeistert von der gelieferten Küche von Beer. Die ganze Lieferkette, von der Planung, der Fertigung und von der exakten Montage haben wir so noch nirgends bekommen. Die ganze Darbietung ist außergewöhnlich. Wir haben unsere individuell gefertigte Küche in kürzester Lieferzeit erhalten. Die Qualität jedes Details ist hervorragend und wir wissen nach mehreren gekauften Küchen bei sogennannten Küchenspezialisten von was wir sprechen. Wir sind froh bei Ihnen gekauft zu haben, solche Arbeit ist es Wert. Danke.",
    ],
  },
  {
    name: "Michael Neubauer",
    text: [
      "Die Beer Küchenmanufaktur ist eine wunderbare Adresse für individuelle Küchen. Sehr gute Beratung, transparente Angebote mit übersichtlichen und aussagekräftigen Entwurfszeichnungen. Termintreu und absolut zuverlässig mit 1a-Arbeit. Uneingeschränkte Weiterempfehlung!",
    ],
  },
  {
    name: "Ingrid Vocht",
    text: [
      "Sehr gute Beratung, individuelle Küchen, versiertes Einbaupersonal, insgesamt problemlose Kommunikation.Sehr zu empfehlen.Perfektes Ergebnis, ich würde auch 10 Sterne vergeben.",
    ],
  },
];

function stilLine(project: Project) {
  const names = project.topics.filter((topic) => topic.cluster === "stile" || topic.cluster === "farben").map((topic) => topic.name);
  return [...new Set(names)].slice(0, 2).join(", ") || project.title;
}

/** The first sentence of a colour page's opening text, for the panel beside its photo. */
function firstSentence(text: string) {
  const clean = plain(text).replace(/[#*_>`]/g, "");
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end > 20 ? clean.slice(0, end + 1) : clean;
  return sentence.length <= 170 ? sentence : "";
}

export default async function BeispielStartseite() {
  const [home, topics, projects] = await Promise.all([fetchHomeCms(), fetchKitchenTopics(), fetchProjects()]);

  const withPhoto = projects.filter((project) => project.image);
  const bySlug = (slug: string) => withPhoto.find((project) => project.slug === slug);

  // Opening: the photos of today's start page.
  const slides = home.heroSlides.length
    ? home.heroSlides
    : withPhoto.slice(0, 1).map((project) => ({ src: wide(project.image), alt: project.title }));

  const streifen = KOLLEKTION.flatMap((item, index) => {
    const project = bySlug(item.foto) ?? withPhoto[index];
    if (!project) return [];
    return [{ ...item, href: "/projekte", image: { src: wide(project.image, 1600), alt: project.title } }];
  });

  const farbSeite = (slug: string): FarbWahl[] => {
    const page = topics.find((topic) => topic.cluster === "farben" && topic.slug === slug);
    if (!page?.image || !page.hex) return [];
    return [
      {
        name: page.name,
        text: firstSentence(page.intro ?? ""),
        href: `/kuechen/farben/${page.slug}`,
        image: page.image,
        alt: page.name,
        color: page.hex,
      },
    ];
  };
  const greige = bySlug(GREIGE.foto);
  const alle = bySlug(ALLE_FARBEN.foto);
  const farben: FarbWahl[] = [
    ...farbSeite("weiss"),
    ...farbSeite("schwarz"),
    ...(greige ? [{ ...GREIGE, href: "/kuechen/farben", image: wide(greige.image, 1600), alt: greige.title }] : []),
    ...(alle
      ? [{ ...ALLE_FARBEN, href: "/kuechen/farben", image: wide(alle.image, 1600), alt: alle.title, linkLabel: "Alle Küchenfarben ansehen" }]
      : []),
  ];

  const picked = REFERENZEN.map(bySlug).filter((project): project is Project => Boolean(project));
  const referenzen = [...picked, ...withPhoto.filter((project) => !picked.includes(project))].slice(0, 5);
  const steps = (home.ablauf?.steps ?? []).slice(0, 4);
  const zitat = home.faq?.quote ? { text: home.faq.quote, source: home.faq.quoteSource } : null;
  const fragen = (home.faq?.items ?? []).slice(0, 5);

  return (
    <div className="bg-paper">
      <BeispielHeader />

      <main>
        {/* Opening: as on the start page today, words from the change list */}
        <StartHero
          slides={slides}
          line="Küchenmanufaktur Wolfersdorf bei Freising"
          title="Wir bauen,"
          emphasis="was bleibt."
          text="Küchen aus eigener Werkstatt – geplant, gefertigt und montiert von einem Team, für München und Umgebung."
          primary={{ href: PLANNER_HREF, label: "Küche planen" }}
          second={{ href: TERMIN_HREF, label: "Termin vereinbaren" }}
        />

        {/* Manufaktur-Intro */}
        <section className="px-5 pt-24 md:px-12 md:pt-[110px]">
          <div className={wrap}>
            <div className="max-w-[680px]">
              <p className={`${eyebrow} mb-4`}>Küchenmanufaktur bei München</p>
              <h2 className={`${h2} mb-[18px] text-[30px] leading-[1.25] md:text-[34px]`}>
                Küchen nach Maß – <em style={kursiv}>seit 1981 aus Wolfersdorf.</em>
              </h2>
              <p className={body}>
                Als Küchenmanufaktur bei Freising planen, fertigen und montieren wir Einbauküchen für München und das Umland – vom
                ersten Entwurf bis zur letzten Fuge aus einer Hand. Jede Küche entsteht in unserer eigenen Werkstatt: massiv,
                millimetergenau, gebaut für Jahrzehnte.
              </p>
            </div>
          </div>
        </section>

        {/* BEER Collection */}
        {streifen.length ? (
          <section id="kollektion" className="scroll-mt-20 px-5 pt-24 md:px-12 md:pt-[120px]">
            <div className={wrap}>
              <h2 className={`${h2} mb-10 text-[34px] leading-[1.15] md:mb-14 md:text-[42px]`}>
                BEER Collection <em style={kursiv}>entdecken</em>
              </h2>
              <KollektionStreifenReihe streifen={streifen} label="BEER Collection: Pure, Pro und Premium" />
            </div>
          </section>
        ) : null}

        {/* Farben */}
        {farben.length ? (
          <section className="px-5 py-24 md:px-12 md:py-[120px]">
            <div className={wrap}>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-14">
                <h2 className={`${h2} text-[34px] leading-[1.15] md:text-[42px]`}>Farben</h2>
                <LocaleLink href="/kuechen/farben" className={quietLink}>
                  Alle Küchenfarben
                </LocaleLink>
              </div>
              {/* On phones the picker runs to the screen edges. */}
              <div className="-mx-5 sm:mx-0">
                <FarbenWahl farben={farben} groupLabel="Küchenfarbe wählen" />
              </div>
            </div>
          </section>
        ) : null}

        {/* Zitat */}
        {zitat ? (
          <section className="bg-karte px-5 py-24 md:px-12 md:py-[110px]">
            <figure className="mx-auto max-w-[980px] text-center">
              <blockquote className="font-serif text-[24px] font-medium italic leading-[1.4] text-ink md:text-[29px]">
                „{plain(zitat.text).replace(/^[„"»]|[“"«]$/g, "")}“
              </blockquote>
              {zitat.source ? <figcaption className="mt-[22px] font-sans text-[13px] text-[#8A867E]">{zitat.source}</figcaption> : null}
            </figure>
          </section>
        ) : null}

        {/* Küchenplaner-Teaser */}
        <section className="bg-cream">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-7 px-5 py-20 md:px-12 md:py-24`}>
            <div>
              <h2 className={`${h2} mb-3 text-[30px] md:text-[36px]`}>
                Welche Küche <em style={kursiv}>passt zu Ihnen?</em>
              </h2>
              <p className={`${body} max-w-[440px]`}>
                Beantworten Sie sieben kurze Fragen – unser Küchenplaner zeigt Ihnen Stile, Materialien und eine erste Preisspanne.
              </p>
            </div>
            <LocaleLink href={PLANNER_HREF} className={quietLink}>
              Küchenplaner starten
            </LocaleLink>
          </div>
        </section>

        {/* Referenzen */}
        <section className="px-5 pt-24 pb-[72px] md:px-12 md:pt-[120px]">
          <div className={wrap}>
            {/* Change list of 26.11.: title "Referenzen", the line "Zuletzt gebaut" above it. */}
            <p className={`${eyebrow} mb-4`}>Zuletzt gebaut</p>
            <h2 className={`${h2} mb-10 text-[34px] md:mb-14 md:text-[42px]`}>Referenzen</h2>
            <SlideRow label="Zuletzt gebaute Küchen" arrowClass="top-[130px]" perRow={4}>
              {referenzen.map((project) => (
                <LocaleLink key={project.slug} href={projectHref(project.slug)} className="block">
                  <div className="relative aspect-square">
                    <CmsImage src={project.image} alt={project.title} fill sizes="(min-width:861px) 260px, 68vw" className="object-cover" />
                  </div>
                  <p className="mt-3.5 font-sans text-[14px] text-ink">{project.title}</p>
                  <p className="mt-[3px] font-sans text-[12px] text-[#8A867E]">
                    {[project.place, stilLine(project)].filter((part) => part && part !== project.title).join(" · ")}
                  </p>
                </LocaleLink>
              ))}
            </SlideRow>
            <div className="mt-12">
              <p className={`${body} mb-5 max-w-[620px]`}>Jede Küche ist für ihr Haus geplant und in Wolfersdorf gebaut.</p>
              <LocaleLink href="/projekte" className={quietLink}>
                Alle Referenzen ansehen
              </LocaleLink>
            </div>
          </div>
        </section>

        {/* So entsteht Ihre Küche: kept as on the example (change list: "übernehmen"); the numbers
            give way to BEER's icons when they arrive. */}
        <section className="bg-paper px-5 pt-[72px] pb-24 md:px-12 md:pb-[110px]">
          <div className={wrap}>
            <p className={`${eyebrow} mb-4`}>Der Weg</p>
            <h2 className={`${h2} mb-12 text-[34px] md:mb-16 md:text-[42px]`}>
              So entsteht <em style={kursiv}>Ihre Küche</em>
            </h2>
            <ol className="grid grid-cols-2 gap-x-8 gap-y-11 min-[861px]:grid-cols-4 min-[861px]:gap-11">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="mb-4 block font-serif text-[30px] leading-none text-messing" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mb-2 font-sans text-[16px] text-ink">{step.title}</p>
                  <p className="font-sans text-[15px] font-light leading-[1.7] text-[#8A867E]">{plain(step.description)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Region & Ausstellung */}
        <section className="bg-cream px-5 py-20 md:px-12 md:py-24">
          <div className={wrap}>
            <div className="max-w-[680px]">
              <p className={`${eyebrow} mb-4`}>Ausstellung Freising</p>
              <h2 className={`${h2} mb-[18px] text-[30px] leading-[1.25] md:text-[34px]`}>
                Küchenstudio für München, Freising <em style={kursiv}>und das Umland.</em>
              </h2>
              <p className={body}>
                In unserer Ausstellung in Freising erleben Sie moderne Küchen, Landhausküchen und grifflose Designküchen in
                Originalgröße – mit Geräten von Bora, Miele, Gaggenau und Quooker. Wir beraten Sie persönlich, messen bei Ihnen auf
                und begleiten Ihr Projekt von Erding bis Dachau, von Pfaffenhofen bis München.
              </p>
            </div>
          </div>
        </section>

        {/* Google-Bewertungen */}
        <section className="px-5 pt-24 md:px-12 md:pt-[120px]">
          <div className={wrap}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
              <div>
                <p className={`${eyebrow} mb-4`}>Google-Bewertungen</p>
                <h2 className={`${h2} text-[34px] leading-[1.15] md:text-[42px]`}>
                  Was unsere Kunden <em style={kursiv}>sagen</em>
                </h2>
              </div>
              <a href={GOOGLE.href} target="_blank" rel="noreferrer" className="font-sans text-[15px] text-[#4A4A46]">
                <span className="font-serif text-[30px] text-ink">{GOOGLE.rating}</span>
                <span className="mx-2.5 tracking-[2px] text-messing">★★★★★</span>
                {GOOGLE.count} Rezensionen bei Google
              </a>
            </div>
            <SlideRow label="Google-Bewertungen">
              {BEWERTUNGEN.map((review) => (
                <figure key={review.name} className="flex h-full min-h-[260px] flex-col bg-karte p-8">
                  <div className="flex items-center justify-between">
                    <span className="tracking-[2px] text-messing" aria-label="5 von 5 Sternen">★★★★★</span>
                    <span className="font-sans text-[12px] text-[#8A867E]">Google</span>
                  </div>
                  <blockquote className="mt-5 space-y-3 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">
                    {review.text.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </blockquote>
                  <figcaption className="mt-auto pt-6 font-sans text-[14px] text-ink">{review.name}</figcaption>
                </figure>
              ))}
            </SlideRow>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-5 py-24 md:px-12 md:py-[120px]">
          <div className="mx-auto max-w-[760px]">
            <h2 className={`${h2} mb-10 text-[34px] md:mb-12 md:text-[42px]`}>
              Häufige <em style={kursiv}>Fragen</em>
            </h2>
            {fragen.map((item) => (
              <details key={item.question} className="group border-t border-[#E5E1DA]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] font-sans text-[16px] text-ink [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span aria-hidden className="font-sans text-[18px] font-light text-bronze">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">–</span>
                  </span>
                </summary>
                <p className="pr-10 pb-6 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">{plain(item.answer)}</p>
              </details>
            ))}
            <div className="border-t border-[#E5E1DA]" />
          </div>
        </section>

        {/* Abschluss */}
        <section className="bg-cream px-5 py-24 text-center md:px-12">
          <span className="mx-auto mb-7 block h-px w-14 bg-messing" aria-hidden />
          <h2 className={`${h2} mb-[18px] text-[34px] md:text-[46px]`}>
            Sprechen wir über <em style={kursiv}>Ihre Küche.</em>
          </h2>
          <p className="mb-[34px] font-sans text-[16px] font-light text-[#8A867E]">
            Persönlich in der Ausstellung Freising oder bei Ihnen zu Hause.
          </p>
          <LocaleLink href={TERMIN_HREF} className={`${blackPill} !px-8 !py-3.5`}>Beratung anfragen</LocaleLink>
        </section>
      </main>

      <BeispielFooter />
    </div>
  );
}
