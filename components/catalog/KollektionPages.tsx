import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import EndBand from "@/components/catalog/EndBand";
import { Frame } from "@/components/catalog/Frame";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import { SchemeHead, SchemeLinks, SchemePanel } from "@/components/catalog/Scheme";
import { StatementBand } from "@/components/catalog/collections/parts";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import KollektionMosaik from "@/components/catalog/kollektion/KollektionMosaik";
import KollektionReihe from "@/components/catalog/kollektion/KollektionReihe";
import KollektionVergleich, { type VergleichEntry } from "@/components/catalog/kollektion/KollektionVergleich";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import type { Project } from "@/lib/catalog";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTION_PATH, kollektionPageHref, type KollektionEntry, type KollektionOverview } from "@/lib/kollektion";
import { KOLLEKTIONEN, kollektionHref } from "@/lib/project-archive";
import { cn, photoKey } from "@/lib/utils";

/**
 * The BEER Kollektion: the overview /kuechen/kollektion and one page each for Pure, Pro and
 * Premium. The overview opens with the sub-menu of /geraete (photo strips with quiet buttons);
 * below it the three collections pass beside a photo that stays, then their kitchens in a row.
 * A collection's page opens on a full photo with its text, then its kitchens, details from
 * them, and the three side by side. Texts: the CMS entries "Kollektionen" and BEER's design.
 */

const COPY = {
  de: {
    kitchens: "Küchen",
    compare: "Pure, Pro und Premium im Vergleich",
    references: "Referenzen",
    houses: "Küchen aus unseren Referenzen",
    allReferences: "Alle Referenzen",
    kitchen: "Zur Küche",
    open: (title: string) => `${title} ansehen`,
    count: (n: number) => `${n} ${n === 1 ? "Referenz" : "Referenzen"}`,
  },
  en: {
    kitchens: "Kitchens",
    compare: "Pure, Pro and Premium compared",
    references: "References",
    houses: "Kitchens from our references",
    allReferences: "All references",
    kitchen: "See the kitchen",
    open: (title: string) => `See ${title}`,
    count: (n: number) => `${n} ${n === 1 ? "reference" : "references"}`,
  },
} as const;

const copyFor = (locale: Locale) => COPY[locale === "en" ? "en" : "de"];

/** The photo of a collection: its own from the CMS, else one of its kitchens. */
function photoOf(entry: KollektionEntry) {
  return entry.image || entry.kitchens[0]?.image || "";
}

/** Kitchens of all collections mixed, so the row does not show one collection after the other. */
function mixed(entries: KollektionEntry[]) {
  const rows: Project[] = [];
  const longest = Math.max(0, ...entries.map((entry) => entry.kitchens.length));
  for (let index = 0; index < longest; index++) {
    for (const entry of [...entries].reverse()) {
      const kitchen = entry.kitchens[index];
      if (kitchen) rows.push(kitchen);
    }
  }
  return rows;
}

function vergleichEntries(entries: KollektionEntry[], locale: Locale): VergleichEntry[] {
  const copy = copyFor(locale);
  return entries.map((entry) => {
    // The photo that stays is a kitchen of the collection the strips above do not show already.
    const strip = photoOf(entry);
    const kitchen = entry.kitchens.find((item) => photoKey(item.image) !== photoKey(strip));
    const rest = entry.kitchens.filter((item) => item !== kitchen);
    return {
      slug: entry.slug,
      title: entry.title,
      name: entry.name,
      line: entry.line,
      text: entry.text,
      level: entry.level,
      href: kollektionPageHref(entry.slug),
      open: copy.open(entry.title),
      examples: entry.kitchens.length ? { href: kollektionHref(entry.slug), label: entry.linkLabel } : undefined,
      count: entry.kitchens.length ? copy.count(entry.kitchens.length) : undefined,
      photo: kitchen
        ? {
            src: kitchen.image,
            alt: kitchen.title,
            kitchen: { href: `/projekte/${kitchen.slug}`, label: `${copy.kitchen}: ${kitchen.title}` },
          }
        : { src: strip, alt: entry.title },
      thumbs: rest.slice(0, 3).map((item) => ({ href: `/projekte/${item.slug}`, title: item.title, image: item.image })),
    };
  });
}

export function KollektionOverviewPage({ data, locale }: { data: KollektionOverview; locale: Locale }) {
  const copy = copyFor(locale);
  const lang = locale === "en" ? "en" : "de";
  const termin = MAIN_ACTIONS.termin;
  const titleOf = new Map(data.entries.map((entry) => [entry.slug, entry.title]));

  // The sub-menu of /geraete: each collection a strip that opens with its text and quiet buttons.
  const photos = data.entries
    .filter((entry) => photoOf(entry))
    .map((entry) => ({
      id: entry.slug,
      title: entry.title,
      image: { src: photoOf(entry), alt: entry.title },
      panel: (
        <SchemePanel
          title={entry.title}
          href={kollektionPageHref(entry.slug)}
          line={entry.line}
          text={entry.text}
          links={
            entry.kitchens.length
              ? [
                  ...entry.kitchens
                    .slice(0, 3)
                    .map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, label: kitchen.title, wide: true })),
                  { href: kollektionHref(entry.slug), label: entry.linkLabel },
                ]
              : []
          }
        />
      ),
    }));

  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd
        path={KOLLEKTION_PATH}
        name={data.title}
        description={data.text}
        items={data.entries.map((entry) => ({ href: kollektionPageHref(entry.slug), title: entry.title }))}
        locale={locale}
      />
      <OpeningPhotos photos={photos} label={data.title} />

      <SchemeHead
        id="kollektion-hero"
        title={data.title}
        lede={data.text}
        cta={{ href: termin.href, label: termin.label[lang] }}
        locale={locale}
        crumbs={{ items: [{ href: "/kuechen", label: copy.kitchens }], current: data.title }}
      />

      <KollektionVergleich
        entries={vergleichEntries(data.entries, locale)}
        heading={copy.compare}
        question={KOLLEKTIONEN.question[lang]}
      />

      <KollektionReihe
        id="kollektion-referenzen"
        title={copy.houses}
        kitchens={mixed(data.entries)}
        collectionOf={(kitchen) => (kitchen.kollektion ? (titleOf.get(kitchen.kollektion.slug) ?? "") : "")}
        more={
          <LocaleLink href={kollektionHref()} className="btn-quiet">
            {copy.allReferences}
          </LocaleLink>
        }
      />

      <EndBand
        title={data.closing.title}
        text={data.closing.text}
        image={data.image || data.entries.find((entry) => entry.kitchens.length)?.kitchens[1]?.image}
        primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
        locale={locale}
      />
    </main>
  );
}

/** The three collections side by side on a collection's page; the one being shown stands out. */
function KollektionNebeneinander({
  entries,
  current,
  locale,
}: {
  entries: KollektionEntry[];
  current: string;
  locale: Locale;
}) {
  const copy = copyFor(locale);
  const lang = locale === "en" ? "en" : "de";
  return (
    <section className="bg-karte px-5 py-20 sm:px-8 lg:px-gutter lg:py-28" aria-labelledby="kollektion-nebeneinander">
      <h2 id="kollektion-nebeneinander" data-rise="" className="t-title max-w-3xl text-ink">
        {copy.compare}
      </h2>
      <p className="t-lede mt-5 max-w-xl text-muted">{KOLLEKTIONEN.question[lang]}</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-5">
        {entries.map((entry) => {
          const here = entry.slug === current;
          return (
            <li
              key={entry.slug}
              className={cn(
                "flex flex-col overflow-hidden border-b-2 px-6 pt-7 pb-8 lg:px-8 lg:pt-9 lg:pb-10",
                here ? "border-messing bg-nacht text-paper" : "border-ink/15 bg-paper text-ink",
              )}
            >
              {photoOf(entry) ? (
                <Frame
                  src={photoOf(entry)}
                  alt={entry.title}
                  className="-mx-6 -mt-7 mb-7 aspect-[16/10] lg:-mx-8 lg:-mt-9 lg:mb-9"
                  sizes="(max-width: 768px) 100vw, 31vw"
                />
              ) : null}
              <LevelSteps level={entry.level} tone={here ? "paper" : "ink"} />
              <h3 className="mt-5 font-serif text-[52px] leading-none font-medium lg:text-[64px]">
                {here ? entry.name : <LocaleLink href={kollektionPageHref(entry.slug)}>{entry.name}</LocaleLink>}
              </h3>
              {entry.line ? (
                <p className={cn("mt-3 font-sans text-[15px] font-medium", here ? "text-messing" : "text-bronze")}>{entry.line}</p>
              ) : null}
              {entry.short ? (
                <p className={cn("mt-3 font-sans text-[16px] leading-relaxed", here ? "text-paper/80" : "text-muted")}>{entry.short}</p>
              ) : null}
              <div className="mt-auto pt-7">
                {here ? (
                  entry.kitchens.length ? (
                    <p className="font-sans text-[14px] text-paper/60">{copy.count(entry.kitchens.length)}</p>
                  ) : null
                ) : (
                  <LocaleLink href={kollektionPageHref(entry.slug)} className="btn-quiet">
                    {copy.open(entry.title)}
                  </LocaleLink>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function KollektionEntryPage({
  entry,
  data,
  locale,
}: {
  entry: KollektionEntry;
  data: KollektionOverview;
  locale: Locale;
}) {
  const copy = copyFor(locale);
  const lang = locale === "en" ? "en" : "de";
  const termin = MAIN_ACTIONS.termin;
  const path = kollektionPageHref(entry.slug);
  const photo = photoOf(entry);
  // The row shows every kitchen of the collection, the one of the opening photo last.
  const kitchens = [
    ...entry.kitchens.filter((kitchen) => photoKey(kitchen.image) !== photoKey(photo)),
    ...entry.kitchens.filter((kitchen) => photoKey(kitchen.image) === photoKey(photo)),
  ];

  return (
    <main className="bg-paper">
      <CollectionJsonLd
        path={path}
        name={entry.title}
        description={entry.text}
        items={entry.kitchens.map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, title: kitchen.title }))}
        locale={locale}
      />

      {/* The collection's photo over the whole screen, drifting slowly while the page scrolls. */}
      <section
        data-site-hero=""
        className="relative isolate -mt-14 flex min-h-[92svh] items-end bg-nacht"
        aria-labelledby="kollektion-titel"
      >
        {photo ? <Frame src={photo} alt={entry.title} className="absolute inset-0" priority sizes="100vw" drift /> : null}
        {/* The photos are light kitchens: an even shade first, then the darker foot for the text. */}
        <div className="absolute inset-0 bg-black/30" aria-hidden />
        <div className="chapter-scrim absolute inset-0" aria-hidden />
        <div className="relative z-10 w-full px-5 pt-32 pb-12 text-paper sm:px-8 lg:px-gutter lg:pb-16">
          <Breadcrumbs
            items={[
              { href: "/kuechen", label: copy.kitchens },
              { href: KOLLEKTION_PATH, label: data.title },
            ]}
            current={entry.title}
            locale={locale}
            tone="paper"
          />
          <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <LevelSteps level={entry.level} />
              <h1 id="kollektion-titel" className="t-display mt-5 text-paper">
                {entry.title}
              </h1>
              {entry.line ? <p className="mt-4 font-sans text-[17px] font-medium text-messing">{entry.line}</p> : null}
            </div>
            <div className="lg:col-span-5">
              {entry.text ? <p className="t-lede max-w-md text-paper/90">{entry.text}</p> : null}
              <CtaPair href={termin.href} label={termin.label[lang]} locale={locale} tone="image" className="mt-7" />
            </div>
          </div>
          {/* The sub-menu of /geraete: the three collections as quiet buttons. */}
          <SchemeLinks
            className="mt-10 border-t border-paper/20 pt-6"
            links={data.entries.map((item) => ({
              href: kollektionPageHref(item.slug),
              label: item.title,
              current: item.slug === entry.slug,
            }))}
          />
        </div>
      </section>

      <KollektionReihe
        id="kollektion-referenzen"
        title={copy.references}
        kitchens={kitchens}
        more={
          <LocaleLink href={kollektionHref(entry.slug)} className="btn-quiet">
            {entry.linkLabel}
          </LocaleLink>
        }
      />
      <KollektionMosaik kitchens={kitchens} label={entry.title} />
      {/* A collection without reference kitchens yet: BEER's longer text about it stands in their place. */}
      {kitchens.length === 0 ? <StatementBand statement={entry.design} rule={false} /> : null}

      <KollektionNebeneinander entries={data.entries} current={entry.slug} locale={locale} />

      <EndBand
        title={data.closing.title}
        text={data.closing.text}
        primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
        locale={locale}
      />
    </main>
  );
}
