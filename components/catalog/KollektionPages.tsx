import CtaPair from "@/components/CtaPair";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import { Frame } from "@/components/catalog/Frame";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import { SchemeHead, SchemeLinks, SchemePanel } from "@/components/catalog/Scheme";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import DreiKacheln, { type Kachel } from "@/components/catalog/kollektion/DreiKacheln";
import DunklesBand from "@/components/catalog/kollektion/DunklesBand";
import KuechenAuswahl from "@/components/catalog/kollektion/KuechenAuswahl";
import KuechenGeschichte from "@/components/catalog/kollektion/KuechenGeschichte";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import QuerGalerie, { type GalerieFoto } from "@/components/catalog/kollektion/QuerGalerie";
import WeltenKarten from "@/components/catalog/kollektion/WeltenKarten";
import type { Project } from "@/lib/catalog";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import { KOLLEKTION_PATH, kollektionPageHref, type KollektionEntry, type KollektionOverview } from "@/lib/kollektion";
import { kollektionHref } from "@/lib/project-archive";
import { photoKey } from "@/lib/utils";

/**
 * The BEER Kollektion: the overview /kuechen/kollektion and one page each for Pure, Pro and
 * Premium. The heads stay as Amine approved them. Everything below follows SieMatic's style world
 * pages section by section (docs/internal/design-refs-kollektion-2026-12-10.md): the collections
 * as cards, a band of photos that moves sideways, a reference kitchen in two staggered columns,
 * a photo with small pictures to choose from, the planner on dark ground, three tiles at the end.
 * Texts: the CMS entries "Kollektionen", the kitchens' own texts, the start page's planner block.
 */

const COPY = {
  de: {
    kitchens: "Küchen",
    compare: "Pure, Pro und Premium im Vergleich",
    references: "Referenzen",
    houses: "Küchen aus unseren Referenzen",
    allReferences: "Alle Referenzen",
    toKitchen: "Zur Küche",
    worlds: "Weitere Seiten",
    tiles: [
      { href: "/kuechen/stile", title: "Küchenstile" },
      { href: "/kuechen/formen", title: "Küchenformen" },
      { href: "/projekte", title: "Referenzen" },
    ],
    open: (title: string) => `${title} ansehen`,
    count: (n: number) => `${n} ${n === 1 ? "Referenz" : "Referenzen"}`,
  },
  en: {
    kitchens: "Kitchens",
    compare: "Pure, Pro and Premium compared",
    references: "References",
    houses: "Kitchens from our references",
    allReferences: "All references",
    toKitchen: "See the kitchen",
    worlds: "More pages",
    tiles: [
      { href: "/kuechen/stile", title: "Kitchen styles" },
      { href: "/kuechen/formen", title: "Kitchen layouts" },
      { href: "/projekte", title: "References" },
    ],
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

/** A detail from a kitchen's gallery that is not its cover. */
function detailOf(kitchen: Project, skip = 0) {
  return (kitchen.bildergalerie ?? []).filter((frame) => photoKey(frame.src) !== photoKey(kitchen.image) && !frame.portrait)[skip];
}

/** Photos for the band that moves sideways: a kitchen large, then a detail or another kitchen small. */
function galleryPhotos(kitchens: Project[], withDetails: boolean): GalerieFoto[] {
  const photos: GalerieFoto[] = [];
  const used = new Set<string>();
  const add = (src: string | undefined, srcSet: string | undefined, alt: string, kitchen: Project) => {
    if (!src || used.has(photoKey(src))) return;
    used.add(photoKey(src));
    photos.push({ src, srcSet, alt, href: `/projekte/${kitchen.slug}`, kitchen: kitchen.title });
  };
  kitchens.slice(0, 12).forEach((kitchen, index) => {
    if (photos.length >= 12) return;
    add(kitchen.image, kitchen.srcSet, kitchen.title, kitchen);
    const detail = withDetails ? detailOf(kitchen) : undefined;
    if (detail) add(detail.src, detail.srcSet, detail.alt, kitchen);
    else if (!withDetails && kitchens[index + 6]) {
      const other = kitchens[index + 6];
      add(other.image, other.srcSet, other.title, other);
    }
  });
  return photos.slice(0, photos.length - (photos.length % 2));
}

/** The three tiles at the end of a page. */
function tilesFor(items: { href: string; title: string; button: string; photo?: { src: string; alt: string } }[]): Kachel[] {
  return items.flatMap((item) => (item.photo ? [{ href: item.href, title: item.title, button: item.button, image: item.photo.src, alt: item.photo.alt }] : []));
}

export function KollektionOverviewPage({ data, locale }: { data: KollektionOverview; locale: Locale }) {
  const copy = copyFor(locale);
  const lang = locale === "en" ? "en" : "de";
  const termin = MAIN_ACTIONS.termin;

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

      <WeltenKarten
        label={data.title}
        cards={data.entries.map((entry) => {
          const strip = photoOf(entry);
          const kitchen = entry.kitchens.find((item) => photoKey(item.image) !== photoKey(strip));
          const detail = kitchen ? detailOf(kitchen) : undefined;
          return {
            slug: entry.slug,
            name: entry.name,
            href: kollektionPageHref(entry.slug),
            button: copy.open(entry.title),
            photos: kitchen
              ? [{ src: kitchen.image, alt: kitchen.title }, ...(detail ? [{ src: detail.src, alt: detail.alt }] : [])]
              : [{ src: strip, alt: entry.title }],
          };
        })}
      />

      <QuerGalerie label={copy.houses} photos={galleryPhotos(mixed(data.entries), false)} />

      <DunklesBand
        title={data.planner.title}
        text={data.planner.text}
        button={{ href: data.planner.buttonHref, label: data.planner.buttonLabel }}
        photo={(() => {
          const kitchen = mixed(data.entries)[3];
          return kitchen ? { src: kitchen.image, alt: kitchen.title } : undefined;
        })()}
      />

      <DreiKacheln
        label={copy.worlds}
        tiles={tilesFor(
          copy.tiles.map((tile, index) => {
            const kitchen = mixed(data.entries)[12 + index];
            return { ...tile, button: copy.open(tile.title), photo: kitchen ? { src: kitchen.image, alt: kitchen.title } : undefined };
          }),
        )}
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
  // The first kitchen with its own text is told in full; the others fill the band and the choice.
  const featured = kitchens.find((kitchen) => kitchen.intro && detailOf(kitchen));
  const rest = kitchens.filter((kitchen) => kitchen !== featured);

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

      {featured ? (
        <KuechenGeschichte
          title={featured.title}
          text={featured.intro}
          href={`/projekte/${featured.slug}`}
          more={copy.toKitchen}
          photo={{ src: featured.image, srcSet: featured.srcSet, alt: featured.title }}
          detail={detailOf(featured)}
        />
      ) : null}

      <QuerGalerie label={entry.title} photos={galleryPhotos(rest, true)} />

      {rest.length ? (
        <KuechenAuswahl
          title={copy.references}
          count={copy.count(entry.kitchens.length)}
          open={copy.toKitchen}
          all={{ href: kollektionHref(entry.slug), label: entry.linkLabel }}
          kitchens={rest.slice(-6).map((kitchen) => ({
            href: `/projekte/${kitchen.slug}`,
            title: kitchen.title,
            place: kitchen.place,
            image: kitchen.image,
            srcSet: kitchen.srcSet,
          }))}
        />
      ) : null}

      <DunklesBand
        title={data.planner.title}
        text={data.planner.text}
        button={{ href: data.planner.buttonHref, label: data.planner.buttonLabel }}
        photo={(() => {
          // A kitchen the band above does not show (it takes the first four).
          const kitchen = rest[4] ?? rest[1] ?? mixed(data.entries)[3];
          return kitchen ? { src: kitchen.image, alt: kitchen.title } : undefined;
        })()}
      />

      <DreiKacheln
        label={copy.worlds}
        tiles={tilesFor([
          ...data.entries
            .filter((item) => item.slug !== entry.slug)
            .map((item) => ({ href: kollektionPageHref(item.slug), title: item.title, button: copy.open(item.title), photo: photoOf(item) ? { src: photoOf(item), alt: item.title } : undefined })),
          { href: KOLLEKTION_PATH, title: data.title, button: copy.open(data.title), photo: data.image ? { src: data.image, alt: data.title } : (mixed(data.entries)[5] ? { src: mixed(data.entries)[5].image, alt: mixed(data.entries)[5].title } : undefined) },
        ])}
      />
    </main>
  );
}
