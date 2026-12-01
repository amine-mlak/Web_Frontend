import BildGalerie from "@/components/beispiel/BildGalerie";
import { Abschluss } from "@/components/beispiel/Rahmen";
import { body, eyebrow, h2, plain, quietLink, wide } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { beraterSlug } from "@/lib/berater";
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
  const form = topicNames(project, "formen").join(", ");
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
  const large = photos[0] ?? { src: project.image, alt: project.title };
  const gallery = photos.slice(1, 13);

  const head = [
    form ? { label: copy.form, value: form, href: undefined as string | undefined } : null,
    collection ? { label: copy.collection, value: collection.name, href: "/#kollektion" } : null,
    project.place ? { label: copy.place, value: project.place, href: undefined } : null,
    designer ? { label: copy.design, value: designer.name, href: "/team" } : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  // Daten & Fakten: form, collection, style and place first, then the project's own facts.
  const facts: { label: string; value: string }[] = [];
  const addFact = (label: string, value?: string) => {
    if (value && !facts.some((fact) => fact.label.toLowerCase() === label.toLowerCase())) facts.push({ label, value });
  };
  addFact(copy.form, form);
  addFact(copy.collection, collection ? [collection.name, collection.line].filter(Boolean).join(" – ") : "");
  addFact(copy.style, style);
  addFact(copy.place, project.place);
  for (const fact of blocks.facts) addFact(fact.label, fact.value);
  addFact(copy.design, designer?.name);

  const hasOwnTexts = Boolean(project.aufgabe || project.loesung);
  const sections = [blocks.intro, ...blocks.sections].filter((section): section is NonNullable<typeof section> => Boolean(section?.text));
  const wrapWide = "mx-auto max-w-[1200px]";

  return (
    <main className="bg-paper">
      {/* Kopf: Titel, Einleitung, bis zu vier Angaben, das große Foto */}
      <section className="px-5 pt-16 md:px-12 md:pt-[104px]">
        <div className="mx-auto max-w-[1120px]">
          <p className={`${eyebrow} mb-5`}>
            {copy.reference}
            {collection ? ` · ${copy.collection} ${collection.name}` : ""}
          </p>
          <h1 className="max-w-[760px] font-serif text-[38px] font-medium leading-[1.12] text-ink md:text-[58px]">{project.title}</h1>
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
                    <CmsImage src={portrait.photo} srcSet={portrait.photoSrcSet} alt={designer.name} fill sizes="120px" className="object-cover" />
                  </div>
                ) : null}
                <div>
                  <p className={`${eyebrow} mb-3`}>{copy.yourDesigner}</p>
                  <h2 className={`${h2} text-[28px] md:text-[32px]`}>{designer.name}</h2>
                  {designer.role ? <p className="mt-1 font-sans text-[14px] text-[#4A4A46]">{designer.role}</p> : null}
                  <p className={`${body} mt-5 max-w-[420px] !text-[15px]`}>{copy.designerText(designer.name)}</p>
                  {/* Opens the booking on the calendar of this person (components/TerminBuchung.tsx). */}
                  <LocaleLink
                    href={`/kontakt?berater=${beraterSlug(designer.name)}#termin`}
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
                <LocaleLink href="/#kollektion" className={`${quietLink} mt-7 inline-block !text-[14px]`}>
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
            <p className={`${eyebrow} mb-4`}>{copy.more}</p>
            <h2 className={`${h2} mb-10 text-[30px] md:mb-12 md:text-[40px]`}>{copy.moreTitle}</h2>
            <ul className="grid gap-x-7 gap-y-12 min-[600px]:grid-cols-2 min-[961px]:grid-cols-3">
              {others.slice(0, 3).map((other) => (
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
                    {other.place ? <p className={`${eyebrow} mt-5`}>{other.place}</p> : null}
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
