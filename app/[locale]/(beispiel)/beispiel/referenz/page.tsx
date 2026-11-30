import type { Metadata } from "next";
import BildGalerie from "@/components/beispiel/BildGalerie";
import { Abschluss, BeispielFooter, BeispielHeader } from "@/components/beispiel/Rahmen";
import { body, eyebrow, h2, kursiv, quietLink, wide } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { fetchProjects } from "@/lib/catalog-api";
import { projectHref, type Project } from "@/lib/catalog";
import { getRequestLocale } from "@/lib/locale";
import { fetchTeamMembers } from "@/lib/team-members";

/**
 * Example only, not linked anywhere: one reference in the layout of BEER's template
 * "BEER Küche Projekt". The photos come from the project in the CMS; the words are those of the
 * template and stand below as stand-in data until the CMS has fields for them.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Referenzseite nach BEER-Vorlage",
  robots: { index: false, follow: false },
};

/** The project in the CMS whose photos the template shows. */
const PROJEKT = "greige-schwarzer-stein-vorkueche";

/**
 * STAND-IN DATA from BEER's template, not in the CMS yet: collection, designer, "Die Aufgabe",
 * "Unsere Lösung", the list of special features, "Daten & Fakten" and the client's voice.
 */
const REFERENZ = {
  kollektion: "Pro",
  kollektionZeile: "Unsere Manufaktur-Kollektion",
  kollektionText:
    "In Pro ist so gut wie alles möglich: freie Maße, große Material- und Farbauswahl, individuelle Details. Die meisten BEER Küchen entstehen in dieser Kollektion.",
  titel: "Grifflose Wohnküche mit Kochinsel",
  titelOrt: "in Freising",
  einleitung:
    "Eine offene Küche in warmen Grautönen: grifflose Fronten in Kaschmirgrau und Cubanitgrau, eine Arbeitsplatte aus Naturstein Negresco und eine Hochschrankwand mit beleuchteten Vitrinen. Geplant von Johannes Sperrer, gefertigt in unserer Manufaktur in Wolfersdorf.",
  form: "Kochinsel mit Hochschrankwand",
  ort: "Freising",
  designer: "Johannes Sperrer",
  designerRolle: "Teamleitung KüchenDesign",
  designerText:
    "Johannes Sperrer hat diese Küche geplant. Wenn Ihnen gefällt, was Sie hier sehen, sprechen Sie am besten direkt mit ihm über Ihr eigenes Projekt.",
  aufgabeTitel: "Eine Küche, die sich wie ein Möbel in den Wohnraum fügt",
  aufgabe:
    "Küche, Essen und Wohnen gehen in diesem Haus ineinander über. Gewünscht war deshalb eine ruhige, grifflose Küche mit viel Stauraum, in der Vorräte und Geräte verschwinden – und die trotzdem Platz für Gläser, Wein und die Kaffeemaschine lässt.",
  loesungTitel: "Kochinsel, Hochschränke über Eck und eine versteckte Speisekammer",
  loesung: [
    "Die Kochinsel in Cubanitgrau steht frei im Raum. Ihr Kochfeld mit integriertem Abzug – ein BORA X Pure – macht eine Dunstabzugshaube überflüssig, der Blick in den Wohnraum bleibt frei. Die Arbeitsplatte aus Naturstein Negresco zieht sich als Rückwand in die Nische weiter.",
    "Die Hochschränke in Kaschmirgrau sind über Eck geführt und nehmen Vitrinen, Geräte und den Durchgang zur Speisekammer auf. So bleibt die Küche aufgeräumt, auch wenn gekocht wird.",
  ],
  besonders: [
    "Beleuchtete Glasvitrinen, flächenbündig in die Hochschrankwand eingelassen",
    "Speisekammer mit Durchgang hinter den Hochschränken",
    "Weintemperierschrank von Miele auf Augenhöhe",
    "Kochfeldabzug in der Insel statt Haube über dem Kopf",
  ],
  fakten: [
    ["Küchenform", "Kochinsel, Hochschränke über Eck, Speisekammer mit Durchgang"],
    ["Kollektion", "Pro – unsere Manufaktur-Kollektion"],
    ["Stil", "Grifflos, modern"],
    ["Ort", "Freising"],
    ["Fronten", "Egger PerfectSense matt in Kaschmirgrau und Cubanitgrau"],
    ["Arbeitsplatte & Rückwand", "Naturstein Negresco"],
    ["Kochfeld & Abzug", "BORA X Pure"],
    ["Geräte", "Miele – sechs Einbaugeräte, darunter der Weintemperierschrank"],
    ["Spüle & Armatur", "Blanco, Quooker"],
    ["Küchendesign", "Johannes Sperrer"],
  ],
  stimme: "Platz für die Stimme der Bauherren: zwei, drei Sätze dazu, wie es sich in der neuen Küche lebt.",
  stimmeVon: "Familie M. · Freising",
};

/** STAND-IN DATA: three further kitchens with an island and the collection each one belongs to. */
const WEITERE = [
  { slug: "schwarz-theke-fensterbank-eiche", kollektion: "Premium" },
  { slug: "runde-insel-eichenstaebe-stein", kollektion: "Premium" },
  { slug: "schwarz-matt-graue-platte-insel", kollektion: "Pro" },
];

function specLine(project: Project) {
  return project.specs
    .filter((spec) => /front|platte/i.test(spec.label))
    .map((spec) => spec.value)
    .join(" · ");
}

export default async function BeispielReferenz() {
  const locale = await getRequestLocale();
  const [projects, team] = await Promise.all([fetchProjects(), fetchTeamMembers(locale)]);
  const project = projects.find((item) => item.slug === PROJEKT) ?? projects.find((item) => item.gallery.length > 4);
  const designer = team.find((person) => person.name === REFERENZ.designer);
  const weitere = WEITERE.flatMap((item) => {
    const found = projects.find((entry) => entry.slug === item.slug && entry.image);
    return found ? [{ ...item, project: found }] : [];
  });
  const fotos = project ? [{ src: project.image, srcSet: project.srcSet, alt: project.title }, ...project.gallery] : [];
  const gross = project?.gallery[2] ?? fotos[0];
  const galerie = fotos.filter((foto) => foto.src !== gross?.src).slice(0, 6);
  const wrapWide = "mx-auto max-w-[1200px]";

  return (
    <div className="bg-paper">
      <BeispielHeader />

      <main>
        {/* Kopf: Titel, Einleitung, vier Angaben */}
        <section className="px-5 pt-16 md:px-12 md:pt-[104px]">
          <div className="mx-auto max-w-[1120px]">
            <p className={`${eyebrow} mb-5`}>Referenz · Kollektion {REFERENZ.kollektion}</p>
            <h1 className="max-w-[760px] font-serif text-[38px] font-medium leading-[1.12] text-ink md:text-[58px]">
              {REFERENZ.titel} <em style={kursiv}>{REFERENZ.titelOrt}</em>
            </h1>
            <p className={`${body} mt-7 max-w-[760px]`}>{REFERENZ.einleitung}</p>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-[#D9CFC0] pt-7 md:grid-cols-4">
              <Angabe label="Küchenform">{REFERENZ.form}</Angabe>
              <Angabe label="Kollektion">
                <LocaleLink href="/beispiel/startseite#kollektion" className="border-b border-bronze pb-0.5 !text-ink">
                  {REFERENZ.kollektion}
                </LocaleLink>
              </Angabe>
              <Angabe label="Ort">{REFERENZ.ort}</Angabe>
              <Angabe label="Küchendesign">
                <LocaleLink href="/team" className="border-b border-bronze pb-0.5 !text-ink">
                  {REFERENZ.designer}
                </LocaleLink>
              </Angabe>
            </dl>

            {gross ? (
              <figure className="mt-12 md:mt-14">
                <div className="relative aspect-[16/9] bg-karte">
                  <CmsImage src={wide(gross.src, 1920)} alt={gross.alt} fill priority sizes="(min-width:1216px) 1120px, 100vw" className="object-cover" />
                </div>
                <figcaption className="mt-3.5 font-sans text-[13px] text-[#4A4A46]">{gross.alt}</figcaption>
              </figure>
            ) : null}
          </div>
        </section>

        {/* Aufgabe und Lösung, daneben Daten & Fakten */}
        <section className="px-5 pt-20 md:px-12 md:pt-[104px]">
          <div className="mx-auto grid max-w-[1120px] gap-14 min-[961px]:grid-cols-[minmax(0,607fr)_minmax(0,449fr)] min-[961px]:gap-16">
            <div>
              <p className={`${eyebrow} mb-4`}>Die Aufgabe</p>
              <h2 className={`${h2} mb-6 max-w-[520px] text-[28px] leading-[1.2] md:text-[36px]`}>{REFERENZ.aufgabeTitel}</h2>
              <p className={body}>{REFERENZ.aufgabe}</p>

              <p className={`${eyebrow} mt-12 mb-4`}>Unsere Lösung</p>
              <h2 className={`${h2} mb-6 max-w-[560px] text-[28px] leading-[1.2] md:text-[36px]`}>{REFERENZ.loesungTitel}</h2>
              <div className={`${body} space-y-4`}>
                {REFERENZ.loesung.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <p className="mt-10 mb-3 font-sans text-[15px] text-ink">Was diese Küche besonders macht</p>
              <ul className="border-t border-[#E5E1DA]">
                {REFERENZ.besonders.map((item) => (
                  <li key={item} className="flex gap-4 border-b border-[#E5E1DA] py-3.5 font-sans text-[15px] font-light text-[#4A4A46]">
                    <span className="text-bronze" aria-hidden>—</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="self-start bg-cream px-6 py-9 md:px-[34px] md:py-11">
              <p className={`${eyebrow} mb-4`}>Auf einen Blick</p>
              <h2 className={`${h2} mb-6 text-[26px] md:text-[30px]`}>Daten &amp; Fakten</h2>
              <dl className="border-t border-[#D9CFC0]">
                {REFERENZ.fakten.map(([label, value]) => (
                  <div key={label} className="border-b border-[#D9CFC0] py-4 last:border-b-0 last:pb-0">
                    <dt className="font-sans text-[12px] text-[#8A867E]">{label}</dt>
                    <dd className="mt-1.5 font-sans text-[15px] leading-[1.5] text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        {/* Bildergalerie */}
        {galerie.length ? (
          <section className="px-5 pt-24 md:px-12 md:pt-[130px]">
            <div className="mx-auto max-w-[1120px]">
              <BildGalerie
                eyebrow="Bildergalerie"
                title="Einblicke in die Küche"
                bilder={galerie.map((foto) => ({ src: wide(foto.src, 1600), alt: foto.alt }))}
              />
            </div>
          </section>
        ) : null}

        {/* Stimme der Bauherren */}
        <section className="px-5 py-24 md:px-12 md:py-[130px]">
          <figure className="mx-auto max-w-[620px] text-center">
            <span className="mx-auto mb-10 block h-px w-16 bg-ink" aria-hidden />
            <blockquote className="font-serif text-[24px] font-medium italic leading-[1.5] text-ink md:text-[30px]">„{REFERENZ.stimme}“</blockquote>
            <figcaption className="mt-7 font-sans text-[12px] uppercase tracking-[2.5px] text-[#4A4A46]">{REFERENZ.stimmeVon}</figcaption>
          </figure>
        </section>

        {/* Küchendesigner und Kollektion */}
        <section className="px-5 pb-24 md:px-12 md:pb-[120px]">
          <div className={`${wrapWide} grid gap-14 border-t border-[#E8DDD0] pt-14 min-[861px]:grid-cols-2 min-[861px]:gap-20`}>
            <div className="flex flex-col gap-7 sm:flex-row">
              {designer?.photo ? (
                <div className="relative size-[120px] shrink-0 overflow-hidden rounded-full bg-karte">
                  <CmsImage src={designer.photo} srcSet={designer.photoSrcSet} alt={REFERENZ.designer} fill sizes="120px" className="object-cover" />
                </div>
              ) : null}
              <div>
                <p className={`${eyebrow} mb-3`}>Ihr Küchendesigner</p>
                <h2 className={`${h2} text-[28px] md:text-[32px]`}>{REFERENZ.designer}</h2>
                <p className="mt-1 font-sans text-[14px] text-[#4A4A46]">{REFERENZ.designerRolle}</p>
                <p className={`${body} mt-5 max-w-[420px] !text-[15px]`}>{REFERENZ.designerText}</p>
                <LocaleLink
                  href="/beispiel/termin"
                  className="mt-7 inline-block bg-ink px-7 py-4 font-sans text-[12px] uppercase tracking-[2px] !text-[#FBF9F5] transition-colors hover:bg-black"
                >
                  Termin mit {REFERENZ.designer}
                </LocaleLink>
              </div>
            </div>
            <div>
              <p className={`${eyebrow} mb-3`}>Die Kollektion</p>
              <h2 className={`${h2} text-[28px] md:text-[32px]`}>{REFERENZ.kollektion}</h2>
              <p className="mt-1 font-sans text-[14px] text-[#4A4A46]">{REFERENZ.kollektionZeile}</p>
              <p className={`${body} mt-5 max-w-[500px] !text-[15px]`}>{REFERENZ.kollektionText}</p>
              <LocaleLink href="/beispiel/startseite#kollektion" className={`${quietLink} mt-7 inline-block !text-[14px]`}>
                Pure, Pro und Premium im Vergleich
              </LocaleLink>
            </div>
          </div>
        </section>

        <Abschluss
          title="Sprechen wir über"
          emphasis="Ihre Küche."
          text="Unverbindlich, am Telefon oder bei uns im Showroom in Wolfersdorf."
          href="/beispiel/termin"
          label="Beratung anfragen"
        />

        {/* Weitere Küchen */}
        {weitere.length ? (
          <section className="px-5 py-24 md:px-12 md:py-[120px]">
            <div className={wrapWide}>
              <p className={`${eyebrow} mb-4`}>Weitere Küchen mit Kochinsel</p>
              <h2 className={`${h2} mb-10 text-[30px] md:mb-12 md:text-[40px]`}>Das könnte Ihnen auch gefallen</h2>
              <ul className="grid gap-x-7 gap-y-12 min-[600px]:grid-cols-2 min-[961px]:grid-cols-3">
                {weitere.map(({ project: other, kollektion }) => (
                  <li key={other.slug}>
                    <LocaleLink href={projectHref(other.slug)} className="block">
                      <div className="relative aspect-[4/3] bg-karte">
                        <CmsImage src={other.image} srcSet={other.srcSet} alt={other.title} fill sizes="(min-width:961px) 380px, 100vw" className="object-cover" />
                        <span className="absolute top-3.5 left-3.5 rounded-full bg-paper px-3 py-1.5 font-sans text-[10px] uppercase tracking-[2px] text-ink">
                          Kollektion {kollektion}
                        </span>
                      </div>
                      <p className={`${eyebrow} mt-5`}>{["Kochinsel", other.place].filter(Boolean).join(" · ")}</p>
                      <p className="mt-2.5 font-serif text-[22px] font-medium leading-[1.25] text-ink md:text-[24px]">{other.title}</p>
                      {specLine(other) ? <p className="mt-2 font-sans text-[14px] font-light text-[#4A4A46]">{specLine(other)}</p> : null}
                    </LocaleLink>
                  </li>
                ))}
              </ul>
              <LocaleLink href="/projekte" className={`${quietLink} mt-12 inline-block !text-[14px]`}>
                Alle Referenzen ansehen
              </LocaleLink>
            </div>
          </section>
        ) : null}
      </main>

      <BeispielFooter />
    </div>
  );
}

function Angabe({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className={eyebrow}>{label}</dt>
      <dd className="mt-2.5 font-sans text-[15px] text-ink">{children}</dd>
    </div>
  );
}
