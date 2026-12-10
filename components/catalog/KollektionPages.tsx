import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import EndBand from "@/components/catalog/EndBand";
import { Frame } from "@/components/catalog/Frame";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import { SchemeHead, SchemeLinks, SchemePanel } from "@/components/catalog/Scheme";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import FokusKarussell from "@/components/catalog/kollektion/FokusKarussell";
import FuellSatz from "@/components/catalog/kollektion/FuellSatz";
import KollektionStapel, { type StapelKarte } from "@/components/catalog/kollektion/KollektionStapel";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import QuerReihe from "@/components/catalog/kollektion/QuerReihe";
import SaeulenGalerie, { type SaeulenFoto } from "@/components/catalog/kollektion/SaeulenGalerie";
import type { Project } from "@/lib/catalog";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTION_PATH, kollektionPageHref, type KollektionEntry, type KollektionOverview } from "@/lib/kollektion";
import { KOLLEKTIONEN, kollektionHref } from "@/lib/project-archive";
import { photoKey } from "@/lib/utils";

/**
 * The BEER Kollektion: the overview /kuechen/kollektion and one page each for Pure, Pro and
 * Premium. The heads stay as Amine approved them (overview: the sub-menu of /geraete; collection:
 * a full photo with its text). Below them every section follows a reference, listed in
 * docs/internal/design-refs-kollektion-2026-12-10.md: a sentence that fills while scrolling, the
 * three collections as photo cards that stack, the kitchens in a row that moves sideways or a
 * focus carousel, details in drifting columns. Texts: the CMS entries "Kollektionen" and BEER's
 * reference page design.
 */

const COPY = {
  de: {
    kitchens: "Küchen",
    compare: "Pure, Pro und Premium im Vergleich",
    references: "Referenzen",
    houses: "Küchen aus unseren Referenzen",
    allReferences: "Alle Referenzen",
    previous: "Zurück",
    next: "Weiter",
    open: (title: string) => `${title} ansehen`,
    count: (n: number) => `${n} ${n === 1 ? "Referenz" : "Referenzen"}`,
  },
  en: {
    kitchens: "Kitchens",
    compare: "Pure, Pro and Premium compared",
    references: "References",
    houses: "Kitchens from our references",
    allReferences: "All references",
    previous: "Back",
    next: "Next",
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

function stapelCards(entries: KollektionEntry[], locale: Locale): StapelKarte[] {
  const copy = copyFor(locale);
  return entries.map((entry) => {
    // Each card shows a kitchen of its collection the strips at the top do not show already.
    const strip = photoOf(entry);
    const kitchen = entry.kitchens.find((item) => photoKey(item.image) !== photoKey(strip));
    return {
      slug: entry.slug,
      name: entry.name,
      line: entry.line,
      text: entry.text,
      level: entry.level,
      href: kollektionPageHref(entry.slug),
      open: copy.open(entry.title),
      examples: entry.kitchens.length ? { href: kollektionHref(entry.slug), label: entry.linkLabel } : undefined,
      count: entry.kitchens.length ? copy.count(entry.kitchens.length) : undefined,
      photo: kitchen ? { src: kitchen.image, alt: kitchen.title } : { src: strip, alt: entry.title },
    };
  });
}

/** Details from the galleries of a collection's kitchens: up to two per kitchen, never a cover. */
function details(kitchens: Project[]): SaeulenFoto[] {
  const used = new Set<string>();
  const found: SaeulenFoto[] = [];
  for (const round of [0, 1]) {
    for (const kitchen of kitchens) {
      const photo = (kitchen.bildergalerie ?? []).filter(
        (frame) => photoKey(frame.src) !== photoKey(kitchen.image) && !used.has(photoKey(frame.src)),
      )[round === 0 ? 0 : 1];
      if (!photo) continue;
      used.add(photoKey(photo.src));
      found.push({ src: photo.src, srcSet: photo.srcSet, alt: photo.alt, href: `/projekte/${kitchen.slug}`, kitchen: kitchen.title });
      if (found.length === 9) return found;
    }
  }
  return found.length >= 6 ? found.slice(0, found.length - (found.length % 3)) : [];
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

      <FuellSatz text={KOLLEKTIONEN.question[lang]} />

      <KollektionStapel cards={stapelCards(data.entries, locale)} label={copy.compare} />

      <QuerReihe
        title={copy.houses}
        kitchens={mixed(data.entries).map((kitchen) => ({
          href: `/projekte/${kitchen.slug}`,
          title: kitchen.title,
          image: kitchen.image,
          srcSet: kitchen.srcSet,
          place: kitchen.place,
          collection: { slug: kitchen.kollektion?.slug ?? "", title: titleOf.get(kitchen.kollektion?.slug ?? "") ?? "" },
        }))}
        all={{ label: copy.allReferences, href: kollektionHref() }}
        more={Object.fromEntries(
          data.entries.map((entry) => [entry.slug, { href: kollektionHref(entry.slug), label: entry.linkLabel }]),
        )}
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

      {/* BEER's longer text about the collection, filling while it passes. */}
      {entry.design ? <FuellSatz text={entry.design} kicker={entry.line} /> : null}

      {kitchens.length ? (
        <section className="bg-paper pb-20 lg:pb-28" aria-labelledby="kollektion-referenzen">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-5 pb-10 sm:px-8 lg:px-gutter lg:pb-14">
            <h2 id="kollektion-referenzen" className="t-title text-ink">
              {copy.references}
            </h2>
            <LocaleLink href={kollektionHref(entry.slug)} className="btn-quiet">
              {entry.linkLabel}
            </LocaleLink>
          </div>
          <FokusKarussell
            label={copy.references}
            previous={copy.previous}
            next={copy.next}
            kitchens={kitchens.map((kitchen) => ({
              href: `/projekte/${kitchen.slug}`,
              title: kitchen.title,
              image: kitchen.image,
              srcSet: kitchen.srcSet,
              place: kitchen.place,
            }))}
          />
        </section>
      ) : null}

      <SaeulenGalerie photos={details(kitchens)} label={entry.title} />

      <div className="bg-paper pt-3 sm:pt-4">
        <KollektionStapel cards={stapelCards(data.entries, locale)} current={entry.slug} label={copy.compare} />
      </div>

      <EndBand
        title={data.closing.title}
        text={data.closing.text}
        primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
        locale={locale}
      />
    </main>
  );
}
