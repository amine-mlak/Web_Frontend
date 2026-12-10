import type { ReactNode } from "react";
import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import { Frame } from "@/components/catalog/Frame";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import PageEnd from "@/components/catalog/PageEnd";
import { SchemeHead, SchemeLinks, SchemePanel } from "@/components/catalog/Scheme";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import KuechenKarten from "@/components/catalog/kollektion/KuechenKarten";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTION_PATH, kollektionPageHref, type KollektionEntry, type KollektionOverview } from "@/lib/kollektion";
import { kollektionHref } from "@/lib/project-archive";

/**
 * The BEER Kollektion: the overview /kuechen/kollektion and one page each for Pure, Pro and
 * Premium. The heads are the ones Amine approved and are shared with the design previews under
 * /beispiel/kollektion-a and -b. Below them the real pages stay plain while a design is chosen:
 * the collection's CMS text, its reference kitchens in the card grid of /projekte, the closing.
 */

export const KOLLEKTION_COPY = {
  de: {
    kitchens: "Küchen",
    references: "Referenzen",
    allReferences: "Alle Referenzen",
    toKitchen: "Zur Küche",
    open: (title: string) => `${title} ansehen`,
    count: (n: number) => `${n} ${n === 1 ? "Referenz" : "Referenzen"}`,
  },
  en: {
    kitchens: "Kitchens",
    references: "References",
    allReferences: "All references",
    toKitchen: "See the kitchen",
    open: (title: string) => `See ${title}`,
    count: (n: number) => `${n} ${n === 1 ? "reference" : "references"}`,
  },
} as const;

export const kollektionCopy = (locale: Locale) => KOLLEKTION_COPY[locale === "en" ? "en" : "de"];

/** The photo of a collection: its own from the CMS, else one of its kitchens. */
export function photoOf(entry: KollektionEntry) {
  return entry.image || entry.kitchens[0]?.image || "";
}

/** The overview's head: the sub-menu of /geraete (photo strips with quiet buttons) and the title block. */
export function KollektionKopf({
  data,
  locale,
  hrefOf = kollektionPageHref,
}: {
  data: KollektionOverview;
  locale: Locale;
  /** Where a collection's name leads (the previews keep it inside the preview). */
  hrefOf?: (slug?: string) => string;
}) {
  const copy = kollektionCopy(locale);
  const termin = MAIN_ACTIONS.termin;
  const photos = data.entries
    .filter((entry) => photoOf(entry))
    .map((entry) => ({
      id: entry.slug,
      title: entry.title,
      image: { src: photoOf(entry), alt: entry.title },
      panel: (
        <SchemePanel
          title={entry.title}
          href={hrefOf(entry.slug)}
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
    <>
      <OpeningPhotos photos={photos} label={data.title} />
      <SchemeHead
        id="kollektion-hero"
        title={data.title}
        lede={data.text}
        cta={{ href: termin.href, label: termin.label[locale === "en" ? "en" : "de"] }}
        locale={locale}
        crumbs={{ items: [{ href: "/kuechen", label: copy.kitchens }], current: data.title }}
      />
    </>
  );
}

/** A collection's head: its photo over the whole screen, its text, and the three collections as quiet buttons. */
export function KollektionSeitenKopf({
  entry,
  data,
  locale,
  hrefOf = kollektionPageHref,
}: {
  entry: KollektionEntry;
  data: KollektionOverview;
  locale: Locale;
  /** Where the buttons of the three collections lead (the previews keep them inside the preview). */
  hrefOf?: (slug?: string) => string;
}) {
  const copy = kollektionCopy(locale);
  const termin = MAIN_ACTIONS.termin;
  const photo = photoOf(entry);
  return (
    <section data-site-hero="" className="relative isolate -mt-14 flex min-h-[92svh] items-end bg-nacht" aria-labelledby="kollektion-titel">
      {photo ? <Frame src={photo} alt={entry.title} className="absolute inset-0" priority sizes="100vw" drift /> : null}
      {/* The photos are light kitchens: an even shade first, then the darker foot for the text. */}
      <div className="absolute inset-0 bg-black/30" aria-hidden />
      <div className="chapter-scrim absolute inset-0" aria-hidden />
      <div className="relative z-10 w-full px-5 pt-32 pb-12 text-paper sm:px-8 lg:px-gutter lg:pb-16">
        <Breadcrumbs
          items={[
            { href: "/kuechen", label: copy.kitchens },
            { href: hrefOf(), label: data.title },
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
            <CtaPair href={termin.href} label={termin.label[locale === "en" ? "en" : "de"]} locale={locale} tone="image" className="mt-7" />
          </div>
        </div>
        {/* The sub-menu of /geraete: the three collections as quiet buttons. */}
        <SchemeLinks
          className="mt-10 border-t border-paper/20 pt-6"
          links={data.entries.map((item) => ({ href: hrefOf(item.slug), label: item.title, current: item.slug === entry.slug }))}
        />
      </div>
    </section>
  );
}

/** The closing every overview of the site ends with: the start page's closing words and the next steps. */
export function KollektionSchluss({ data, locale }: { data: KollektionOverview; locale: Locale }) {
  return (
    <PageEnd
      title={data.closing.title}
      text={data.closing.text}
      primary={{ href: data.closing.buttonHref, label: data.closing.buttonLabel }}
      locale={locale}
    />
  );
}

/** One collection, plainly: its name, its CMS text, its kitchens in the card grid, the way to all of them. */
function KollektionAbschnitt({
  entry,
  locale,
  heading,
  limit,
  children,
}: {
  entry: KollektionEntry;
  locale: Locale;
  heading: ReactNode;
  limit?: number;
  children?: ReactNode;
}) {
  const copy = kollektionCopy(locale);
  const kitchens = limit ? entry.kitchens.slice(0, limit) : entry.kitchens;
  return (
    <section className="border-t border-line px-5 py-16 sm:px-8 lg:px-gutter lg:py-24" aria-labelledby={`kollektion-${entry.slug}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id={`kollektion-${entry.slug}`} className="t-section text-ink">
          {heading}
        </h2>
        {entry.kitchens.length ? (
          <p className="font-sans text-[15px] font-light text-muted tabular-nums">{copy.count(entry.kitchens.length)}</p>
        ) : null}
      </div>
      {children}
      {kitchens.length ? <KuechenKarten kitchens={kitchens} locale={locale} /> : null}
      {entry.kitchens.length ? (
        <p className="mt-12">
          <LocaleLink href={kollektionHref(entry.slug)} className="btn-quiet">
            {entry.linkLabel}
          </LocaleLink>
        </p>
      ) : null}
    </section>
  );
}

export function KollektionOverviewPage({ data, locale }: { data: KollektionOverview; locale: Locale }) {
  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd
        path={KOLLEKTION_PATH}
        name={data.title}
        description={data.text}
        items={data.entries.map((entry) => ({ href: kollektionPageHref(entry.slug), title: entry.title }))}
        locale={locale}
      />
      <KollektionKopf data={data} locale={locale} />
      {data.entries.map((entry) => (
        <KollektionAbschnitt
          key={entry.slug}
          entry={entry}
          locale={locale}
          limit={4}
          heading={<LocaleLink href={kollektionPageHref(entry.slug)}>{entry.title}</LocaleLink>}
        >
          {entry.text ? <p className="t-lede mt-5 max-w-2xl text-muted">{entry.text}</p> : null}
        </KollektionAbschnitt>
      ))}
      <KollektionSchluss data={data} locale={locale} />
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
  const copy = kollektionCopy(locale);
  return (
    <main className="bg-paper">
      <CollectionJsonLd
        path={kollektionPageHref(entry.slug)}
        name={entry.title}
        description={entry.text}
        items={entry.kitchens.map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, title: kitchen.title }))}
        locale={locale}
      />
      <KollektionSeitenKopf entry={entry} data={data} locale={locale} />
      {entry.kitchens.length ? <KollektionAbschnitt entry={entry} locale={locale} heading={copy.references} /> : null}
      <KollektionSchluss data={data} locale={locale} />
    </main>
  );
}
