import type { Metadata } from "next";
import { Abschluss, BeispielFooter, BeispielHeader } from "@/components/beispiel/Rahmen";
import { body, eyebrow, h2, kursiv, wide } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import FotoWechsel from "@/components/beispiel/FotoWechsel";
import InstagramFeed from "@/components/InstagramFeed";
import LocaleLink from "@/components/LocaleLink";
import { fetchProjects } from "@/lib/catalog-api";
import { projectHref } from "@/lib/catalog";

/**
 * Example only, not linked anywhere: the inspiration page in the layout of BEER's template
 * "BEER Inspiration". Photos come from projects in the CMS; the words are those of the template
 * and stand below as stand-in data. The template's fields for moving pictures are empty, so they
 * are neutral fields here too.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Inspirationsseite nach BEER-Vorlage",
  robots: { index: false, follow: false },
};

/** STAND-IN DATA: the projects whose photos stand in for the template's pictures. The opening
 * shows six photos one after another, as the template's six dots suggest. */
const HERO_PROJEKTE = [
  "pure-nature-eichenwand-lange-insel",
  "runde-insel-eichenstaebe-stein",
  "salbei-schrankwand-lange-insel",
  "eichenlamellen-ziegelgewoelbe",
  "taubenblau-messinggriffe-insel",
  "muenchen-weiss-grifflos",
];
const BAND_PROJEKT = "greige-schwarzer-stein-vorkueche";

/** STAND-IN DATA from the template: three ideas, each with the kitchen it leads to. */
const IDEEN = [
  {
    title: "Wenn Kochen und Wohnen zusammenrücken",
    text: "Eine Insel als Mittelpunkt – zum Kochen, Arbeiten, Reden. Für alle, die selten allein in der Küche stehen.",
    projekt: "greige-schwarzer-stein-vorkueche",
    foto: 2,
    panel: "#F7F5F1",
    color: "#141414",
  },
  {
    title: "Alles da, nichts zu sehen",
    text: "Hinter einer ruhigen Front verschwindet die ganze Technik – und eine begehbare Speisekammer. Für Ordnungsliebende.",
    projekt: "taubenblau-messinggriffe-insel",
    foto: -1,
    panel: "#131311",
    color: "#F6F3EC",
  },
  {
    title: "Charakter statt Katalog",
    text: "Alteiche, schwarzer Stahl, offene Regale: eine Küche, die nach zehn Jahren besser aussieht als am ersten Tag.",
    projekt: "stahlkueche-altholz",
    foto: -1,
    panel: "#8E8578",
    color: "#FBF9F5",
  },
];

const FRAGEN = [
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
];

const PUNKTE = ["#FDFCFA", "#8E8578", "#131311", "#C2A483"];

/** A neutral field where the template leaves room for a film. */
function Filmfeld({ className }: { className: string }) {
  return (
    <div className={`flex items-center justify-center bg-[#EDEAE4] ${className}`}>
      <span className="font-sans text-[11px] uppercase tracking-[3px] text-[#A39D92]">Bewegtbild folgt</span>
    </div>
  );
}

export default async function BeispielInspiration() {
  const projects = (await fetchProjects()).filter((project) => project.image);
  const bySlug = (slug: string) => projects.find((project) => project.slug === slug);
  const heroFotos = HERO_PROJEKTE.flatMap((slug) => {
    const project = bySlug(slug);
    if (!project) return [];
    // The project title still carries an old collection name ("Pure Nature", BEER-54).
    const alt = /pure nature/i.test(project.title) ? "Küche mit Eichenwand und langer grauer Insel" : project.title;
    return [{ src: wide(project.image), alt }];
  });
  if (!heroFotos.length && projects[0]) heroFotos.push({ src: wide(projects[0].image), alt: projects[0].title });
  const band = bySlug(BAND_PROJEKT) ?? projects[1];
  const ideen = IDEEN.flatMap((idee) => {
    const project = bySlug(idee.projekt);
    if (!project) return [];
    const foto = idee.foto >= 0 ? project.gallery[idee.foto] : undefined;
    return [{ ...idee, project, src: foto?.src ?? project.image, alt: foto?.alt ?? project.title }];
  });
  const wrapMid = "mx-auto max-w-[1120px]";

  return (
    <div className="bg-paper">
      <BeispielHeader />

      <main>
        {/* Kopf: Foto mit Textkarte */}
        <FotoWechsel fotos={heroFotos}>
          <div className="relative flex h-full flex-col justify-end px-5 pb-7 md:px-12 md:pb-[84px]">
            <div className="max-w-[594px] self-start bg-[rgba(18,17,15,0.16)] px-[18px] py-5 backdrop-blur-[10px] backdrop-saturate-[1.05] md:px-7 md:py-7">
              <p className="mb-3 font-sans text-[10px] uppercase tracking-[3px] text-[#F6F3EC] md:mb-[18px] md:text-[11px]">Küche planen · Inspiration</p>
              <h1 className="mb-3 font-serif text-[32px] font-medium leading-[1.12] text-paper md:mb-4 md:text-[50px]">
                Noch keine Idee? <em style={kursiv}>Perfekt.</em>
              </h1>
              <p className="mb-5 max-w-[500px] font-sans text-[15px] font-light leading-[1.7] text-[#F1EEE7] md:mb-7 md:text-[17px]">
                Die meisten unserer Kunden starten genau hier: mit Bildern statt Plänen. Schauen Sie sich um – der Rest ergibt sich im Gespräch.
              </p>
              <a href="#ideen" className="inline-block rounded-full bg-paper px-[26px] py-3 font-sans text-[14px] !text-ink transition-colors hover:bg-white">
                Ideen ansehen
              </a>
            </div>
          </div>
        </FotoWechsel>

        {/* Inspiration in Bewegung */}
        <section id="ideen" className="scroll-mt-16 px-5 pt-20 md:px-12 md:pt-[110px]">
          <div className={wrapMid}>
            <p className={`${eyebrow} mb-4`}>Inspiration in Bewegung</p>
            <h2 className={`${h2} mb-5 text-[32px] leading-[1.15] md:text-[42px]`}>
              Ideen, die man <em style={kursiv}>sehen muss.</em>
            </h2>
            <p className={`${body} max-w-[560px]`}>
              Fotos zeigen die Oberfläche, Bewegtbild zeigt das Gefühl: Licht, Material und Details unserer Küchen – lassen Sie sich treiben
              und merken Sie sich, was hängen bleibt.
            </p>
            <Filmfeld className="mt-10 aspect-[16/9]" />
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <Filmfeld className="aspect-[16/10]" />
              <Filmfeld className="aspect-[16/10]" />
              <Filmfeld className="aspect-[16/10]" />
            </div>
          </div>
        </section>

        {/* Ein Foto über die ganze Breite */}
        {band ? (
          <section className="relative mt-20 aspect-[4/3] bg-karte sm:aspect-[2/1] md:mt-[120px]">
            <CmsImage src={wide(band.image)} alt={band.title} fill sizes="100vw" className="object-cover" />
          </section>
        ) : null}

        {/* Drei Ideen */}
        <section className="px-5 py-20 md:px-12 md:py-[110px]">
          <ul className={`${wrapMid} space-y-7`}>
            {ideen.map((idee) => (
              <li key={idee.title} className="grid min-h-[340px] md:grid-cols-2">
                <div className="relative min-h-[260px]">
                  <CmsImage src={wide(idee.src, 1280)} alt={idee.alt} fill sizes="(min-width:768px) 560px, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-col items-center justify-center px-7 py-12 text-center md:px-12" style={{ background: idee.panel, color: idee.color }}>
                  <h3 className="max-w-[340px] font-serif text-[26px] font-medium leading-[1.3] md:text-[30px]">{idee.title}</h3>
                  <p className="mt-5 max-w-[340px] font-sans text-[15px] font-light leading-[1.7] opacity-90">{idee.text}</p>
                  <LocaleLink
                    href={projectHref(idee.project.slug)}
                    className="mt-7 inline-block rounded-full bg-[rgba(253,252,250,0.86)] px-[22px] py-[9px] font-sans text-[13px] !text-ink transition-colors hover:bg-white"
                  >
                    Küche ansehen
                  </LocaleLink>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Gut zu wissen */}
        <section className="grid md:grid-cols-[1fr_2fr]">
          <div className="flex flex-col items-center justify-center gap-6 bg-espresso px-8 py-14 md:py-[120px]">
            <span className="block h-px w-14 bg-messing" aria-hidden />
            <p className="font-sans text-[11px] uppercase tracking-[3px] text-messing">Gut zu wissen</p>
            <div className="flex gap-3" aria-hidden>
              {PUNKTE.map((farbe) => (
                <span key={farbe} className="size-[26px] rounded-full" style={{ background: farbe }} />
              ))}
            </div>
          </div>
          <figure className="flex flex-col justify-center bg-bronze-tafel px-7 py-14 text-[#FBF9F5] md:px-14 md:py-[120px]">
            <blockquote className="max-w-[640px] font-serif text-[24px] font-medium italic leading-[1.45] md:text-[30px]">
              „Sie müssen nicht wissen, was Sie wollen. Sie müssen nur wissen, was Ihnen gefällt – den Rest sortieren wir gemeinsam.“
            </blockquote>
            <figcaption className="mt-6 font-sans text-[13px] tracking-[0.5px]">Aus dem ersten Gespräch in unserer Ausstellung Freising</figcaption>
          </figure>
        </section>

        {/* Fragen */}
        <section className="px-5 py-24 md:px-12 md:py-[120px]">
          <div className="mx-auto max-w-[760px]">
            <h2 className={`${h2} mb-10 text-[32px] md:mb-12 md:text-[42px]`}>
              Was viele <em style={kursiv}>zuerst fragen</em>
            </h2>
            {FRAGEN.map((item) => (
              <details key={item.q} className="group border-t border-[#E5E1DA]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] font-sans text-[16px] text-ink [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span aria-hidden className="font-sans text-[18px] font-light text-bronze">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">–</span>
                  </span>
                </summary>
                <p className="pr-10 pb-6 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">{item.a}</p>
              </details>
            ))}
            <div className="border-t border-[#E5E1DA]" />
          </div>
        </section>

        <Abschluss
          title="Sammeln Sie Ideen –"
          emphasis="wir machen daraus eine Küche."
          text="Unverbindlich, ohne Grundriss, ohne Vorwissen: Zeigen Sie uns Ihre Lieblingsbilder, wir zeigen Ihnen, was möglich ist."
          href="/beispiel/termin"
          label="Ideengespräch vereinbaren"
        />

        {/* Instagram: the template shows it; BEER has been asked whether it stays (BEER-55). */}
        <InstagramFeed />
      </main>

      <BeispielFooter />
    </div>
  );
}
