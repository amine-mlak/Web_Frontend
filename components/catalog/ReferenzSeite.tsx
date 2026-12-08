import { kollektionPageHref } from "@/lib/kollektion";
import BildGalerie from "@/components/beispiel/BildGalerie";
import { Abschluss } from "@/components/beispiel/Rahmen";
import { body, eyebrow, h2, kursiv, plain, quietLink, wide } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { projectHref, type Project } from "@/lib/catalog";
import { TERMIN_HREF } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import type { ProjectBlocks } from "@/lib/project-blocks";
import type { TeamVoice } from "@/lib/team-voices";

/**
 * A reference kitchen in the layout of BEER's project template (Nov 2026): title and four facts,
 * one large photo, "Die Aufgabe" and "Unsere Lösung" beside "Daten & Fakten", the photo row, the
 * clients' voice, the designer with a button to their own calendar, the collection, further
 * kitchens. Collection, designer and the texts are picked or written on the Referenzküche in the
 * CMS; a part whose field is empty is left out, and until "Die Aufgabe" is written the project's
 * existing sections stand in its place.
 */

const COPY = {
  de: {
    reference: "Referenz",
    collection: "Kollektion",
    form: "Küchenform",
    style: "Stil",
    place: "Ort",
    design: "Küchendesign",
    task: "Die Aufgabe",
    solution: "Unsere Lösung",
    special: "Was diese Küche besonders macht",
    glance: "Auf einen Blick",
    facts: "Daten & Fakten",
    gallery: "Bildergalerie",
    galleryTitle: "Einblicke in die Küche",
    yourDesigner: "Ihr Küchendesigner",
    designerText: (name: string) =>
      `${name} hat diese Küche geplant. Wenn Ihnen gefällt, was Sie hier sehen, sprechen Sie am besten direkt mit ihm über Ihr eigenes Projekt.`,
    meet: (name: string) => `Termin mit ${name}`,
    theCollection: "Die Kollektion",
    compare: "Pure, Pro und Premium im Vergleich",
    closeTitle: "Sprechen wir über",
    closeEmphasis: "Ihre Küche.",
    closeText: "Unverbindlich, am Telefon oder bei uns im Showroom in Wolfersdorf.",
    closeButton: "Beratung anfragen",
    more: "Weitere Küchen",
    moreWith: (word: string) => (word === "U-Form" ? `Weitere Küchen in ${word}` : `Weitere Küchen mit ${word}`),
    inPlace: (place: string) => (/^(Raum|Landkreis|Großraum)\s/.test(place) ? `im ${place}` : `in ${place}`),
    moreTitle: "Das könnte Ihnen auch gefallen",
    all: "Alle Referenzen ansehen",
  },
  en: {
    reference: "Reference",
    collection: "Collection",
    form: "Layout",
    style: "Style",
    place: "Place",
    design: "Kitchen design",
    task: "The brief",
    solution: "Our solution",
    special: "What makes this kitchen special",
    glance: "At a glance",
    facts: "Facts",
    gallery: "Gallery",
    galleryTitle: "A look inside the kitchen",
    yourDesigner: "Your kitchen designer",
    designerText: (name: string) =>
      `${name} planned this kitchen. If you like what you see here, the best way is to talk to them directly about your own project.`,
    meet: (name: string) => `Appointment with ${name}`,
    theCollection: "The collection",
    compare: "Pure, Pro and Premium compared",
    closeTitle: "Let us talk about",
    closeEmphasis: "your kitchen.",
    closeText: "No obligation, by phone or in our showroom in Wolfersdorf.",
    closeButton: "Request a consultation",
    more: "More kitchens",
    moreWith: (word: string) => `More kitchens: ${word}`,
    inPlace: (place: string) => `in ${place}`,
    moreTitle: "You might also like",
    all: "See all references",
  },
} as const;

function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((part) => plain(part))
    .filter(Boolean);
}

function topicNames(project: Project, cluster: string) {
  return project.topics.filter((topic) => topic.cluster === cluster).map((topic) => topic.name);
}

/**
 * The rows of "Daten & Fakten" in the order and with the names of BEER's template. The CMS keeps
 * its short list words (Form, Kochen, Spüle); the page shows the template's names for them. Rows
 * the template does not have (Insel, Nische, Außerdem …) follow "Spüle & Armatur" as written.
 */
const FACT_ORDER = [
  "Fronten",
  "Arbeitsplatte & Rückwand",
  "Arbeitsplatte",
  "Rückwand",
  "Kochfeld & Abzug",
  "Geräte",
  "Spüle & Armatur",
];
const FACT_NAME: Record<string, string> = {
  form: "Küchenform",
  küchenform: "Küchenform",
  stil: "Stil",
  ort: "Ort",
  fronten: "Fronten",
  "arbeitsplatte & rückwand": "Arbeitsplatte & Rückwand",
  kochen: "Kochfeld & Abzug",
  kochfeld: "Kochfeld & Abzug",
  "kochfeld & abzug": "Kochfeld & Abzug",
  geräte: "Geräte",
  spüle: "Spüle & Armatur",
  "spüle & armatur": "Spüle & Armatur",
};

function factValue(rows: { label: string; value: string }[], label: string) {
  return rows.find((row) => row.label.toLowerCase() === label.toLowerCase())?.value ?? "";
}

/**
 * The kitchen's form in one word, as the template's "Weitere Küchen mit Kochinsel" and the card
 * line "Kochinsel · Ort" use it: read from the "Form" row, else from the picked form.
 */
export function kuechenformWort(project: Project) {
  const form = factValue(project.specs, "Form");
  const tags = project.topics.filter((topic) => topic.cluster === "formen").map((topic) => topic.name);
  if (/kochinsel/i.test(form)) return "Kochinsel";
  if (/^U-Form/i.test(form) || tags.includes("U-Form")) return "U-Form";
  if (/halbinsel/i.test(form)) return "Halbinsel";
  if (/insel/i.test(form) || tags.includes("Küche mit Insel")) return "Insel";
  return "";
}

function specLine(project: Project) {
  return project.specs
    .filter((spec) => /front|platte/i.test(spec.label))
    .map((spec) => spec.value)
    .join(" · ");
}

export default function ReferenzSeite({
  project,
  blocks,
  others,
  team,
  locale,
}: {
  project: Project;
  blocks: ProjectBlocks;
  others: Project[];
  team: TeamVoice[];
  locale: Locale;
}) {
  const copy = COPY[locale === "en" ? "en" : "de"];
  const collection = project.kollektion;
  const designer = project.designer;
  const portrait = designer ? team.find((person) => person.name === designer.name) : undefined;
  // Küchenform is the kitchen's own words from its "Form" row; the picked form only stands in.
  const form = factValue(blocks.facts, "Form") || factValue(blocks.facts, "Küchenform") || topicNames(project, "formen").join(", ");
  const style = topicNames(project, "stile").join(", ");

  // Every photo of the kitchen once, in page order; the first is the large one under the title.
  const seen = new Set<string>();
  const photos = [
    blocks.hero.photo,
    blocks.hero.detailLeft,
    blocks.hero.detailRight,
    blocks.intro?.photo,
    blocks.intro?.photo2,
    ...blocks.sections.flatMap((section) => [section.photo, section.photo2]),
    ...blocks.morePhotos,
  ].filter((photo): photo is NonNullable<typeof photo> => {
    if (!photo?.src || seen.has(photo.src)) return false;
    seen.add(photo.src);
    return true;
  });
  // A moved kitchen: exactly its Titelfoto and its Bildergalerie from the CMS. Otherwise the old blocks.
  const moved = Boolean(project.bildergalerie?.length);
  const large = moved ? { src: project.image, alt: project.imageAlt ?? project.title } : (photos[0] ?? { src: project.image, alt: project.title });
  const gallery = moved ? (project.bildergalerie ?? []) : photos.slice(1, 13);

  const head = [
    form ? { label: copy.form, value: form, href: undefined as string | undefined } : null,
    collection ? { label: copy.collection, value: collection.name, href: kollektionPageHref(collection.slug) } : null,
    project.place ? { label: copy.place, value: project.place, href: undefined } : null,
    designer ? { label: copy.design, value: designer.name, href: "/team" } : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  // Daten & Fakten in the template's order: Küchenform, Kollektion, Stil, Ort, Fronten, Arbeitsplatte &
  // Rückwand, Kochfeld & Abzug, Geräte, Spüle & Armatur, the kitchen's other rows, Küchendesign last.
  const facts: { label: string; value: string }[] = [];
  const addFact = (label: string, value?: string) => {
    if (value && !facts.some((fact) => fact.label.toLowerCase() === label.toLowerCase())) facts.push({ label, value });
  };
  const de = locale !== "en";
  const rows = new Map<string, string>();
  for (const fact of blocks.facts) {
    const label = (de && FACT_NAME[fact.label.toLowerCase()]) || fact.label;
    if (!rows.has(label)) rows.set(label, fact.value);
  }
  const worktop = rows.get("Arbeitsplatte");
  const backsplash = rows.get("Rückwand");
  if (de && worktop && backsplash && !rows.has("Arbeitsplatte & Rückwand")) {
    // Both written: one row, as in the template.
    rows.set("Arbeitsplatte & Rückwand", worktop === backsplash ? worktop : `${worktop}, Rückwand ${backsplash}`);
    rows.delete("Arbeitsplatte");
    rows.delete("Rückwand");
  }
  // The template writes "Pro – unsere Manufaktur-Kollektion" after the dash.
  const line = collection?.line.replace(/^Unsere\s/, "unsere ") ?? "";
  addFact(copy.form, form);
  addFact(copy.collection, collection ? [collection.name, line].filter(Boolean).join(" – ") : "");
  addFact(copy.style, rows.get("Stil") || style);
  addFact(copy.place, project.place || rows.get("Ort"));
  // Without a written row, the collections picked under "Einordnung" fill Fronten, Arbeitsplatte and Geräte.
  const picked = (kind: string) => project.materials.filter((item) => item.kind === kind).map((item) => item.name).join(", ");
  if (de && !rows.has("Fronten") && picked("front")) rows.set("Fronten", picked("front"));
  if (de && !rows.has("Arbeitsplatte & Rückwand") && !rows.has("Arbeitsplatte") && picked("worktop")) rows.set("Arbeitsplatte", picked("worktop"));
  if (de && !rows.has("Geräte") && project.brands.length) rows.set("Geräte", project.brands.map((brand) => brand.name).join(", "));
  for (const label of FACT_ORDER) addFact(label, rows.get(label));
  for (const [label, value] of rows) {
    if (!["Form", "Küchenform", "Ort", "Stil"].includes(label)) addFact(label, value);
  }
  addFact(copy.design, designer?.name);

  const hasOwnTexts = Boolean(project.aufgabe || project.loesung);
  const sections = [blocks.intro, ...blocks.sections].filter((section): section is NonNullable<typeof section> => Boolean(section?.text));
  const wrapWide = "mx-auto max-w-[1200px]";
  // "Weitere Küchen mit Kochinsel" only when every card shown is one; each card names its own form.
  const shown = others.slice(0, 3);
  const words = shown.map(kuechenformWort);
  const moreWord = words.length && words.every((word) => word && word === words[0]) ? words[0] : "";

  return (
    <main className="bg-paper">
      {/* Kopf: Titel, Einleitung, bis zu vier Angaben, das große Foto */}
      <section className="px-5 pt-16 md:px-12 md:pt-[104px]">
        <div className="mx-auto max-w-[1120px]">
          <p className={`${eyebrow} mb-5`}>
            {copy.reference}
            {collection ? ` · ${copy.collection} ${collection.name}` : ""}
          </p>
          <h1 className="max-w-[760px] font-serif text-[38px] font-medium leading-[1.12] text-ink md:text-[58px]">
            {project.title}
            {/* The template sets the place in italics after the title: "… mit Kochinsel in Freising". */}
            {project.place && !project.title.includes(project.place) ? (
              <>
                {" "}
                <em style={kursiv}>{copy.inPlace(project.place)}</em>
              </>
            ) : null}
          </h1>
          {project.intro ? <p className={`${body} mt-7 max-w-[760px]`}>{plain(project.intro)}</p> : null}
          {head.length ? (
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-[#D9CFC0] pt-7 md:grid-cols-4">
              {head.map((item) => (
                <div key={item.label}>
                  <dt className={eyebrow}>{item.label}</dt>
                  <dd className="mt-2.5 font-sans text-[15px] text-ink">
                    {item.href ? (
                      <LocaleLink href={item.href} className="border-b border-bronze pb-0.5 !text-ink">
                        {item.value}
                      </LocaleLink>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <figure className="mt-12 md:mt-14">
            <div className="relative aspect-[16/9] bg-karte">
              <CmsImage src={wide(large.src, 1920)} alt={large.alt} fill priority sizes="(min-width:1216px) 1120px, 100vw" className="object-cover" />
            </div>
            {large.alt && large.alt !== project.title ? (
              <figcaption className="mt-3.5 font-sans text-[13px] text-[#4A4A46]">{large.alt}</figcaption>
            ) : null}
          </figure>
        </div>
      </section>

      {/* Aufgabe und Lösung, daneben Daten & Fakten */}
      <section className="px-5 pt-20 md:px-12 md:pt-[104px]">
        <div className="mx-auto grid max-w-[1120px] gap-14 min-[961px]:grid-cols-[minmax(0,607fr)_minmax(0,449fr)] min-[961px]:gap-16">
          <div>
            {hasOwnTexts ? (
              <>
                {project.aufgabe ? (
                  <>
                    <p className={`${eyebrow} mb-4`}>{copy.task}</p>
                    {project.aufgabeTitel ? (
                      <h2 className={`${h2} mb-6 max-w-[520px] text-[28px] leading-[1.2] md:text-[36px]`}>{project.aufgabeTitel}</h2>
                    ) : null}
                    <div className={`${body} space-y-4`}>
                      {paragraphs(project.aufgabe).map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </>
                ) : null}
                {project.loesung ? (
                  <>
                    <p className={`${eyebrow} ${project.aufgabe ? "mt-12" : ""} mb-4`}>{copy.solution}</p>
                    {project.loesungTitel ? (
                      <h2 className={`${h2} mb-6 max-w-[560px] text-[28px] leading-[1.2] md:text-[36px]`}>{project.loesungTitel}</h2>
                    ) : null}
                    <div className={`${body} space-y-4`}>
                      {paragraphs(project.loesung).map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              <div className="space-y-12">
                {sections.map((section, index) => (
                  <div key={`${section.heading ?? ""}-${index}`}>
                    {section.heading ? (
                      <h2 className={`${h2} mb-6 max-w-[560px] text-[28px] leading-[1.2] md:text-[36px]`}>{section.heading}</h2>
                    ) : null}
                    <div className={`${body} space-y-4`}>
                      {paragraphs(section.text).map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {project.besonderheiten?.length ? (
              <>
                <p className="mt-10 mb-3 font-sans text-[15px] text-ink">{copy.special}</p>
                <ul className="border-t border-[#E5E1DA]">
                  {project.besonderheiten.map((item) => (
                    <li key={item} className="flex gap-4 border-b border-[#E5E1DA] py-3.5 font-sans text-[15px] font-light text-[#4A4A46]">
                      <span className="text-bronze" aria-hidden>
                        —
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>

          {facts.length ? (
            <aside className="self-start bg-cream px-6 py-9 md:px-[34px] md:py-11">
              <p className={`${eyebrow} mb-4`}>{copy.glance}</p>
              <h2 className={`${h2} mb-6 text-[26px] md:text-[30px]`}>{copy.facts}</h2>
              <dl className="border-t border-[#D9CFC0]">
                {facts.map((fact) => (
                  <div key={fact.label} className="border-b border-[#D9CFC0] py-4 last:border-b-0 last:pb-0">
                    <dt className="font-sans text-[12px] text-[#8A867E]">{fact.label}</dt>
                    <dd className="mt-1.5 font-sans text-[15px] leading-[1.5] text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          ) : null}
        </div>
      </section>

      {/* Bildergalerie */}
      {gallery.length ? (
        <section className="px-5 pt-24 md:px-12 md:pt-[130px]">
          <div className="mx-auto max-w-[1120px]">
            <BildGalerie
              eyebrow={copy.gallery}
              title={copy.galleryTitle}
              bilder={gallery.map((photo) => ({ src: wide(photo.src, 1600), alt: photo.alt }))}
            />
          </div>
        </section>
      ) : null}

      {/* Stimme der Bauherren */}
      {project.stimme ? (
        <section className="px-5 pt-24 md:px-12 md:pt-[130px]">
          <figure className="mx-auto max-w-[620px] text-center">
            <span className="mx-auto mb-10 block h-px w-16 bg-ink" aria-hidden />
            <blockquote className="font-serif text-[24px] font-medium italic leading-[1.5] text-ink md:text-[30px]">
              „{plain(project.stimme).replace(/^[„"»]|[“"«]$/g, "")}“
            </blockquote>
            {project.stimmeVon ? (
              <figcaption className="mt-7 font-sans text-[12px] uppercase tracking-[2.5px] text-[#4A4A46]">{project.stimmeVon}</figcaption>
            ) : null}
          </figure>
        </section>
      ) : null}

      {/* Küchendesigner und Kollektion */}
      {designer || collection ? (
        <section className="px-5 pt-24 md:px-12 md:pt-[130px]">
          <div className={`${wrapWide} grid gap-14 border-t border-[#E8DDD0] pt-14 min-[861px]:grid-cols-2 min-[861px]:gap-20`}>
            {designer ? (
              <div className="flex flex-col gap-7 sm:flex-row">
                {portrait?.photo ? (
                  <div className="relative size-[120px] shrink-0 overflow-hidden rounded-full bg-karte">
                    <CmsImage src={portrait.photo} srcSet={portrait.photoSrcSet} alt={designer.name} fill sizes="120px" className="object-cover object-[50%_18%] origin-[50%_26%] translate-y-[16%] scale-[1.65]" />
                  </div>
                ) : null}
                <div>
                  <p className={`${eyebrow} mb-3`}>{copy.yourDesigner}</p>
                  <h2 className={`${h2} text-[28px] md:text-[32px]`}>{designer.name}</h2>
                  {designer.role ? <p className="mt-1 font-sans text-[14px] text-[#4A4A46]">{designer.role}</p> : null}
                  <p className={`${body} mt-5 max-w-[420px] !text-[15px]`}>{copy.designerText(designer.name)}</p>
                  {/* The booking from its first step: visitors choose the kind of appointment and the adviser themselves. */}
                  <LocaleLink
                    href={TERMIN_HREF}
                    className="mt-7 inline-block bg-ink px-7 py-4 font-sans text-[12px] uppercase tracking-[2px] !text-[#FBF9F5] transition-colors hover:bg-black"
                    data-umami-event="cta_termin"
                    data-umami-event-placement="project_designer"
                  >
                    {copy.meet(designer.name)}
                  </LocaleLink>
                </div>
              </div>
            ) : null}
            {collection ? (
              <div>
                <p className={`${eyebrow} mb-3`}>{copy.theCollection}</p>
                <h2 className={`${h2} text-[28px] md:text-[32px]`}>{collection.name}</h2>
                {collection.line ? <p className="mt-1 font-sans text-[14px] text-[#4A4A46]">{collection.line}</p> : null}
                {collection.text ? <p className={`${body} mt-5 max-w-[500px] !text-[15px]`}>{collection.text}</p> : null}
                <LocaleLink href="/projekte#referenzen-kollektionen" className={`${quietLink} mt-7 inline-block !text-[14px]`}>
                  {copy.compare}
                </LocaleLink>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="pt-24 md:pt-[120px]">
        <Abschluss title={copy.closeTitle} emphasis={copy.closeEmphasis} text={copy.closeText} href={TERMIN_HREF} label={copy.closeButton} />
      </div>

      {/* Weitere Küchen */}
      {others.length ? (
        <section className="px-5 py-24 md:px-12 md:py-[120px]">
          <div className={wrapWide}>
            <p className={`${eyebrow} mb-4`}>{moreWord ? copy.moreWith(moreWord) : copy.more}</p>
            <h2 className={`${h2} mb-10 text-[30px] md:mb-12 md:text-[40px]`}>{copy.moreTitle}</h2>
            <ul className="grid gap-x-7 gap-y-12 min-[600px]:grid-cols-2 min-[961px]:grid-cols-3">
              {shown.map((other, index) => (
                <li key={other.slug}>
                  <LocaleLink href={projectHref(other.slug)} className="block">
                    <div className="relative aspect-[4/3] bg-karte">
                      <CmsImage src={other.image} srcSet={other.srcSet} alt={other.title} fill sizes="(min-width:961px) 380px, 100vw" className="object-cover" />
                      {other.kollektion ? (
                        <span className="absolute top-3.5 left-3.5 rounded-full bg-paper px-3 py-1.5 font-sans text-[10px] uppercase tracking-[2px] text-ink">
                          {copy.collection} {other.kollektion.name}
                        </span>
                      ) : null}
                    </div>
                    {words[index] || other.place ? (
                      <p className={`${eyebrow} mt-5`}>{[words[index], other.place].filter(Boolean).join(" · ")}</p>
                    ) : null}
                    <p className="mt-2.5 font-serif text-[22px] font-medium leading-[1.25] text-ink md:text-[24px]">{other.title}</p>
                    {specLine(other) ? <p className="mt-2 font-sans text-[14px] font-light text-[#4A4A46]">{specLine(other)}</p> : null}
                  </LocaleLink>
                </li>
              ))}
            </ul>
            <LocaleLink href="/projekte" className={`${quietLink} mt-12 inline-block !text-[14px]`}>
              {copy.all}
            </LocaleLink>
          </div>
        </section>
      ) : null}
    </main>
  );
}
