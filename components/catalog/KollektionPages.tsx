import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import EndBand from "@/components/catalog/EndBand";
import HouseCard from "@/components/catalog/HouseCard";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import PageEnd from "@/components/catalog/PageEnd";
import { SchemeChoices, SchemeHead, SchemePanel } from "@/components/catalog/Scheme";
import { Frame } from "@/components/catalog/collections/parts";
import { Breadcrumbs, HouseLine } from "@/components/catalog/clusters/parts";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTION_PATH, kollektionPageHref, type KollektionEntry, type KollektionOverview } from "@/lib/kollektion";
import { projectHouse } from "@/lib/project-card";
import { kollektionHref } from "@/lib/project-archive";

/**
 * The BEER Kollektion in the page scheme of /geraete (Christian Beer, 5 Dec 2026: "die
 * Kollektionen brauchen dann eine eigene Seite – nach dem Schema von den Geräten"): the overview
 * with Pure, Pro and Premium as photo strips, and one page per collection with its kitchens.
 */

const COPY = {
  de: {
    kitchens: "Küchen",
    choose: "Pure, Pro oder Premium?",
    more: "Mehr erfahren",
    references: "Referenzen",
    houses: "Küchen aus unseren Referenzen",
    allReferences: "Alle Referenzen",
  },
  en: {
    kitchens: "Kitchens",
    choose: "Pure, Pro or Premium?",
    more: "Learn more",
    references: "References",
    houses: "Kitchens from our references",
    allReferences: "All references",
  },
} as const;

const copyFor = (locale: Locale) => COPY[locale === "en" ? "en" : "de"];

/** The photo of a collection: its own from the CMS, else one of its kitchens. */
function photoOf(entry: KollektionEntry) {
  return entry.image || entry.kitchens[0]?.image || "";
}

export function KollektionOverviewPage({ data, locale }: { data: KollektionOverview; locale: Locale }) {
  const copy = copyFor(locale);
  const en = locale === "en";
  const termin = MAIN_ACTIONS.termin;

  // Each collection opens on its photo; its quiet buttons lead to a few of its kitchens and to all of them.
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
                  ...entry.kitchens.slice(0, 3).map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, label: kitchen.title, wide: true })),
                  { href: kollektionHref(entry.slug), label: entry.linkLabel },
                ]
              : []
          }
        />
      ),
    }));

  const marked = data.entries.flatMap((entry) => entry.kitchens);
  const houses = marked
    .filter((kitchen) => !photos.some((photo) => photo.image.src === kitchen.image))
    .slice(0, 4)
    .map((kitchen) => projectHouse(kitchen));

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
        cta={{ href: termin.href, label: termin.label[en ? "en" : "de"] }}
        locale={locale}
        crumbs={{ items: [{ href: "/kuechen", label: copy.kitchens }], current: data.title }}
      />

      <SchemeChoices
        id="kollektion-wahl"
        title={copy.choose}
        items={data.entries.map((entry) => ({
          href: kollektionPageHref(entry.slug),
          title: entry.title,
          text: entry.line || undefined,
          note: entry.text,
          more: `${copy.more}: ${entry.title}`,
        }))}
      />

      {houses.length ? (
        <HouseLine houses={houses} title={copy.houses} more={{ href: kollektionHref(), label: copy.allReferences }} />
      ) : null}

      <PageEnd
        title={data.closing.title}
        text={data.closing.text}
        primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
        locale={locale}
      />
    </main>
  );
}

const GRID = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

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
  const en = locale === "en";
  const termin = MAIN_ACTIONS.termin;
  const path = kollektionPageHref(entry.slug);
  const photo = photoOf(entry);
  const houses = entry.kitchens.filter((kitchen) => kitchen.image !== photo).map((kitchen) => projectHouse(kitchen));
  const others = data.entries
    .filter((item) => item.slug !== entry.slug && photoOf(item))
    .map((item) => ({ href: kollektionPageHref(item.slug), title: item.title, text: item.line || undefined, image: photoOf(item) }));

  return (
    <main className="bg-paper">
      <CollectionJsonLd
        path={path}
        name={entry.title}
        description={entry.text}
        items={entry.kitchens.map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, title: kitchen.title }))}
        locale={locale}
      />

      {/* The head of the pages under /geraete: where the page sits, its name, its sentence. */}
      <header className="px-5 pt-8 sm:px-8 lg:px-gutter lg:pt-12">
        <Breadcrumbs
          items={[
            { href: "/kuechen", label: copy.kitchens },
            { href: KOLLEKTION_PATH, label: data.title },
          ]}
          current={entry.title}
          locale={locale}
          tone="ink"
        />
        <div className="mt-6 grid items-end gap-x-12 gap-y-6 lg:mt-8 lg:grid-cols-12">
          <h1 className="t-title text-ink lg:col-span-7">{entry.title}</h1>
          <div className="lg:col-span-5 lg:pb-1.5">
            {entry.line ? <p className="font-sans text-[16px] font-medium text-ink">{entry.line}</p> : null}
            {entry.text ? <p className={`t-lede max-w-md text-muted ${entry.line ? "mt-2" : ""}`}>{entry.text}</p> : null}
            <CtaPair href={termin.href} label={termin.label[en ? "en" : "de"]} locale={locale} className="mt-6" />
          </div>
        </div>
      </header>

      {photo ? (
        <figure className="mt-10 lg:mt-14">
          <Frame src={photo} alt={entry.title} className="aspect-[2/1] w-full lg:aspect-[21/9]" priority sizes="100vw" />
        </figure>
      ) : null}

      {/* Its reference kitchens; a collection without any shows none, not an empty list. */}
      {houses.length ? (
        <section className="px-5 py-16 sm:px-8 lg:px-gutter lg:py-24" aria-labelledby="kollektion-referenzen">
          <h2 id="kollektion-referenzen" className="t-section text-ink">
            {copy.references}
          </h2>
          <ul className={`mt-10 ${GRID}`}>
            {houses.slice(0, 9).map((house) => (
              <li key={house.href}>
                <HouseCard
                  house={house}
                  frameClassName="aspect-[4/3]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  meta="tight"
                />
              </li>
            ))}
          </ul>
          <LocaleLink href={kollektionHref(entry.slug)} className="btn-quiet mt-12">
            {entry.linkLabel} <span aria-hidden="true">→</span>
          </LocaleLink>
        </section>
      ) : (
        <div className="pb-16 lg:pb-24" />
      )}

      <EndBand
        title={data.closing.title}
        text={data.closing.text}
        primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
        tiles={others}
        tilesTitle={copy.choose}
        locale={locale}
      />
    </main>
  );
}
