import type { Metadata } from "next";
import Image from "next/image";
import FarbenWahl, { type FarbWahl } from "@/components/beispiel/FarbenWahl";
import KollektionStreifenReihe from "@/components/beispiel/KollektionStreifen";
import SlideRow from "@/components/beispiel/SlideRow";
import StartHero from "@/components/beispiel/StartHero";
import { blackPill, body, eyebrow, h2, kursiv, plain, quietLink, wide, wrap } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import LocaleLink from "@/components/LocaleLink";
import { fetchKitchenTopics, fetchProjects } from "@/lib/catalog-api";
import { projectHref, type Project } from "@/lib/catalog";
import { seoFor } from "@/lib/cms-seo";
import { MAIN_ACTIONS } from "@/lib/cta";
import { fetchHomeStart, HOME_COLOUR_FALLBACK, HOME_REFERENCE_FALLBACK } from "@/lib/home-start";
import { getRequestLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { fetchHomeCms, type HeroIntroContent, type HomeCms } from "@/lib/strapi";

export const revalidate = 120;

/**
 * The start page after BEER's change list of 26 Nov 2026 and Jane's draft: today's opening with
 * new words, "BEER Collection entdecken" as strips, "Farben", five references in a row, the way
 * to the kitchen, questions. Every part reads the CMS; where the CMS has nothing yet, the texts
 * of lib/home-start.ts stand in.
 */

/** The opening words of the change list. They stand until the CMS holds its own new words. */
const HERO: HeroIntroContent = {
  eyebrow: "Küchenmanufaktur Wolfersdorf bei Freising",
  title: "Wir bauen,",
  emphasis: "was bleibt.",
  text: "Küchen aus eigener Werkstatt – geplant, gefertigt und montiert von einem Team, für München und Umgebung.",
  buttonLabel: "",
  buttonHref: "",
};

/**
 * Whether the start page entry in the CMS has been filled in its new form. The small line above
 * the references is a field only the new form has; until it is filled, the opening words, the
 * colours and the references come from the change list (code), not from the older entry.
 */
function cmsIsNew(home: HomeCms) {
  return Boolean(home.projekte?.eyebrow);
}

function heroWords(home: HomeCms): HeroIntroContent {
  const panel = home.heroPanel;
  if (!panel || !cmsIsNew(home)) return HERO;
  return { ...panel, eyebrow: panel.eyebrow || HERO.eyebrow };
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const home = await fetchHomeCms();
  return pageMetadata({
    title: "BEER Küchenmanufaktur | Wolfersdorf bei Freising",
    description: plain(heroWords(home).text),
    path: "/",
    image: home.heroSlides[0]?.src,
    cms: seoFor(locale, home),
  });
}

function stilLine(project: Project) {
  const names = project.topics
    .filter((topic) => topic.cluster === "stile" || topic.cluster === "farben")
    .map((topic) => topic.name);
  return [...new Set(names)].slice(0, 2).join(", ") || project.title;
}

/** The first sentence of a colour page's opening text, for the panel beside its photo. */
function firstSentence(text: string) {
  const clean = plain(text).replace(/[#*_>`]/g, "");
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end > 20 ? clean.slice(0, end + 1) : clean;
  return sentence.length <= 170 ? sentence : "";
}

export default async function Home() {
  const locale = await getRequestLocale();
  const [home, start, topics, projects] = await Promise.all([
    fetchHomeCms(),
    fetchHomeStart(),
    fetchKitchenTopics(),
    fetchProjects(),
  ]);

  const withPhoto = projects.filter((project) => project.image);
  const bySlug = (slug?: string) => (slug ? withPhoto.find((project) => project.slug === slug) : undefined);

  const fromCmsForm = cmsIsNew(home);
  const hero = heroWords(home);
  const slides = home.heroSlides.length
    ? home.heroSlides
    : withPhoto.slice(0, 1).map((project) => ({ src: wide(project.image), alt: project.title }));

  // BEER Collection: the first strip explains it, then Pure, Pro and Premium.
  const streifen = start.strips.flatMap((item, index) => {
    const project = bySlug(item.fallbackProject) ?? withPhoto[index];
    const image = item.image
      ? { src: item.image, alt: item.name }
      : project
        ? { src: wide(project.image, 1600), alt: project.title }
        : null;
    if (!image) return [];
    return [{ id: item.id, name: item.name, line: item.line, text: item.text, linkLabel: item.linkLabel, href: "/projekte", image }];
  });

  // Farben: colours with a page of their own are picked in the CMS, the other fields follow.
  const colourPages = topics.filter((topic) => topic.cluster === "farben");
  // The change list names four choices: Weiß, Schwarz, Greige and "Alle Farben".
  const colourSlugs = fromCmsForm && home.entdecken?.colourPicks?.length ? home.entdecken.colourPicks : ["weiss", "schwarz"];
  const fromPages: FarbWahl[] = colourSlugs.flatMap((slug) => {
    const page = colourPages.find((topic) => topic.slug === slug);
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
  });
  const fromCms: FarbWahl[] = (fromCmsForm ? (home.entdecken?.colors ?? []) : []).map((tile) => ({
    name: tile.title,
    text: tile.text ? plain(tile.text) : undefined,
    href: tile.href,
    image: tile.image,
    alt: tile.alt,
    color: tile.color,
    split: tile.color2,
    linkLabel: tile.buttonLabel || undefined,
  }));
  const fromCode: FarbWahl[] = HOME_COLOUR_FALLBACK.flatMap((item) => {
    const project = bySlug(item.fallbackProject);
    if (!project) return [];
    return [
      {
        name: item.name,
        text: item.text,
        href: item.href,
        image: wide(project.image, 1600),
        alt: project.title,
        color: item.color,
        split: item.split,
        linkLabel: item.linkLabel,
      },
    ];
  });
  const farben = [...fromPages, ...(fromCms.length ? fromCms : fromCode)];

  // Referenzen: five kitchens, the picked ones first.
  const referencePicks = fromCmsForm && home.projekte?.picks?.length ? home.projekte.picks : HOME_REFERENCE_FALLBACK;
  const picked = referencePicks.map(bySlug).filter((project): project is Project => Boolean(project));
  const referenzen = [...picked, ...withPhoto.filter((project) => !picked.includes(project))].slice(0, 5);
  // Panel row of Jane's draft: the tall cabinet with glass cabinets and wine cabinet of the greige kitchen.
  const tafelKueche = bySlug("greige-schwarzer-stein-vorkueche");
  const tafelFoto =
    tafelKueche?.bildergalerie?.find((photo) => /Weinkühlschrank|Glasvitrine/.test(photo.alt)) ??
    (tafelKueche ? { src: tafelKueche.image, alt: tafelKueche.title } : undefined);
  const referenceWords = {
    eyebrow: home.projekte?.eyebrow || "Zuletzt gebaut",
    title: (fromCmsForm && home.projekte?.title) || "Referenzen",
    text: (fromCmsForm && home.projekte?.text) || "Jede Küche ist für ihr Haus geplant und in Wolfersdorf gebaut.",
    link: (fromCmsForm && home.projekte?.linkLabel) || "Alle Referenzen",
  };

  const steps = (home.ablauf?.steps ?? []).slice(0, 4);
  // The quote sits in the CMS block "So entsteht Ihre Küche"; the questions block held it before.
  const quoteText = home.ablauf?.quote || home.faq?.quote;
  const zitat = quoteText ? { text: quoteText, source: home.ablauf?.quote ? home.ablauf.quoteSource : home.faq?.quoteSource } : null;
  const fragen = (home.faq?.items ?? []).slice(0, 5);

  return (
    <main className="bg-paper">
      <LocalBusinessJsonLd />

      {/* Opening: the photos of the start page, the words of the change list */}
      <StartHero
        slides={slides}
        line={hero.eyebrow}
        title={hero.title}
        emphasis={hero.emphasis}
        text={plain(hero.text)}
        primary={{ href: MAIN_ACTIONS.planner.href, label: MAIN_ACTIONS.planner.label[locale] }}
        second={{ href: MAIN_ACTIONS.termin.href, label: MAIN_ACTIONS.termin.label[locale] }}
        shade="bottom"
      />

      {/* Einleitung */}
      <section className="px-5 pt-24 md:px-12 md:pt-[110px]">
        <div className={wrap}>
          <div className="mx-auto max-w-[680px] text-center">
            {start.intro.eyebrow ? <p className={`${eyebrow} mb-4`}>{start.intro.eyebrow}</p> : null}
            <h2 className={`${h2} mb-[18px] text-[30px] leading-[1.25] md:text-[34px]`}>
              {start.intro.title} {start.intro.emphasis ? <em style={kursiv}>{start.intro.emphasis}</em> : null}
            </h2>
            <p className={body}>{start.intro.text}</p>
          </div>
        </div>
      </section>

      {/* BEER Collection */}
      {streifen.length ? (
        <section id="kollektion" className="scroll-mt-20 px-5 pt-24 md:px-12 md:pt-[120px]">
          <div className={wrap}>
            <h2 className={`${h2} mb-10 text-[34px] leading-[1.15] md:mb-14 md:text-[42px]`}>
              {start.collectionTitle} {start.collectionEmphasis ? <em style={kursiv}>{start.collectionEmphasis}</em> : null}
            </h2>
            <KollektionStreifenReihe streifen={streifen} label="BEER Collection: Pure, Pro und Premium" />
          </div>
        </section>
      ) : null}

      {/* Farben */}
      {farben.length ? (
        <section className="px-5 py-24 md:px-12 md:py-[120px]">
          <div className={wrap}>
            {/* The link stands on the title's text line. */}
            <div className="mb-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 md:mb-14">
              <h2 className={`${h2} text-[34px] leading-[1.15] md:text-[42px]`}>
                {(fromCmsForm && home.entdecken?.coloursTitle) || "Farben"}
              </h2>
              <LocaleLink href="/kuechen/farben" className={quietLink}>
                {home.entdecken?.coloursLinkLabel || "Alle Küchenfarben"}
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

      {/* Farbtafel of Jane's draft: photo, the bronze panel "Vintage Love", the drawn kitchen. */}
      {tafelFoto ? (
        <section className="grid min-[861px]:min-h-[520px] min-[861px]:grid-cols-[2fr_1fr_1fr]">
          <div className="relative min-h-[320px]">
            <CmsImage src={wide(tafelFoto.src, 1600)} alt={tafelFoto.alt} fill sizes="(min-width:861px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col items-center justify-center gap-[18px] bg-bronze-tafel px-10 py-16 text-center text-[#FBF9F5]">
            <p className="font-sans text-[11px] uppercase tracking-[3px] opacity-85">Vintage Love</p>
            <p className="font-serif text-[32px] font-medium italic leading-[1.3]">Warm, echt, gemütlich.</p>
            <p className="max-w-[280px] font-sans text-[15px] font-light leading-[1.7] opacity-90">
              Eine Küche, die nach Zuhause aussieht – gebaut aus Eiche, Messing und Zeit.
            </p>
          </div>
          <div className="relative hidden min-h-[320px] bg-espresso min-[861px]:block">
            <Image src="/beispiel-assets/kueche-skizze-espresso.webp" alt="" fill sizes="25vw" className="object-cover" />
          </div>
        </section>
      ) : null}

      {/* Küchenplaner */}
      <section className="bg-cream">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-7 px-5 py-20 md:px-12 md:py-24`}>
          <div>
            <h2 className={`${h2} mb-3 text-[30px] md:text-[36px]`}>
              {start.planner.title} {start.planner.emphasis ? <em style={kursiv}>{start.planner.emphasis}</em> : null}
            </h2>
            {start.planner.text ? <p className={`${body} max-w-[440px]`}>{start.planner.text}</p> : null}
          </div>
          <LocaleLink
            href={start.planner.buttonHref}
            className={quietLink}
            data-umami-event={MAIN_ACTIONS.planner.event}
            data-umami-event-placement="home_band"
          >
            {start.planner.buttonLabel}
          </LocaleLink>
        </div>
      </section>

      {/* Referenzen */}
      {referenzen.length ? (
        <section className="px-5 pt-24 pb-[72px] md:px-12 md:pt-[120px]">
          <div className={wrap}>
            {/* As in Jane's draft: the small line "Referenzen", the title "Zuletzt gebaut" with "gebaut" in
                italics, three large square photos at a time, the black "Alle Referenzen" button in the middle. */}
            <p className={`${eyebrow} mb-4`}>{referenceWords.title}</p>
            <h2 className={`${h2} mb-10 text-[34px] md:mb-14 md:text-[48px]`}>
              {referenceWords.eyebrow.split(" ").slice(0, -1).join(" ")} <em style={kursiv}>{referenceWords.eyebrow.split(" ").slice(-1)[0]}</em>
            </h2>
            <SlideRow label={referenceWords.title} arrowClass="top-[calc(50%-40px)]" perRow={3}>
              {referenzen.map((project) => (
                <LocaleLink key={project.slug} href={projectHref(project.slug)} className="block">
                  <div className="relative aspect-square bg-karte">
                    <CmsImage src={project.image} alt={project.title} fill sizes="(min-width:861px) 380px, 80vw" className="object-cover" />
                  </div>
                  <p className="mt-5 font-sans text-[17px] text-ink">{project.place || stilLine(project)}</p>
                  <p className="mt-1 font-sans text-[15px] font-light text-[#8A867E]">{project.title}</p>
                </LocaleLink>
              ))}
            </SlideRow>
            <div className="mt-14 text-center">
              <LocaleLink href="/projekte" className={blackPill}>
                {referenceWords.link}
              </LocaleLink>
            </div>
          </div>
        </section>
      ) : null}

      {/* So entsteht Ihre Küche: the numbers give way to BEER's icons when they arrive. */}
      {steps.length ? (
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
      ) : null}

      {/* Ausstellung und Region */}
      <section className="bg-cream px-5 py-20 md:px-12 md:py-24">
        <div className={wrap}>
          <div className="mx-auto max-w-[680px] text-center">
            {start.region.eyebrow ? <p className={`${eyebrow} mb-4`}>{start.region.eyebrow}</p> : null}
            <h2 className={`${h2} mb-[18px] text-[30px] leading-[1.25] md:text-[34px]`}>
              {start.region.title} {start.region.emphasis ? <em style={kursiv}>{start.region.emphasis}</em> : null}
            </h2>
            <p className={body}>{start.region.text}</p>
          </div>
        </div>
      </section>

      {/* Häufige Fragen */}
      {fragen.length ? (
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
      ) : null}

      {/* Schluss */}
      <section className="bg-cream px-5 py-24 text-center md:px-12">
        <span className="mx-auto mb-7 block h-px w-14 bg-messing" aria-hidden />
        <h2 className={`${h2} mb-[18px] text-[34px] md:text-[46px]`}>
          {start.closing.title} {start.closing.emphasis ? <em style={kursiv}>{start.closing.emphasis}</em> : null}
        </h2>
        {start.closing.text ? <p className="mb-[34px] font-sans text-[16px] font-light text-[#8A867E]">{start.closing.text}</p> : null}
        <LocaleLink
          href={start.closing.buttonHref}
          className={`${blackPill} !px-8 !py-3.5`}
          data-umami-event={MAIN_ACTIONS.termin.event}
          data-umami-event-placement="home_closing"
        >
          {start.closing.buttonLabel}
        </LocaleLink>
      </section>
    </main>
  );
}
