import {
  KollektionKopf,
  KollektionSchluss,
  KollektionSeitenKopf,
  kollektionCopy,
  photoOf,
} from "@/components/catalog/KollektionPages";
import Buehne, { type BuehnenEintrag } from "@/components/catalog/kollektion/Buehne";
import { EditorialIndex, EditorialKapitel } from "@/components/catalog/kollektion/Editorial";
import type { Project } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import type { KollektionEntry, KollektionOverview } from "@/lib/kollektion";
import { kollektionHref } from "@/lib/project-archive";
import { photoKey } from "@/lib/utils";

/**
 * Two design directions for the Kollektion pages, shown under /beispiel only (noindex, not
 * linked) so Amine can choose. Both keep the approved heads; only the body differs.
 * A: one screen that works like the head (choose, and photo, text and kitchens swap in place).
 * B: an editorial read (very large type, few big photos set off-centre, calm space).
 * Texts: the CMS Kollektion entries and the kitchens' own names and places, nothing else.
 */

export type Variante = "a" | "b";
export const vorschauHref = (variante: Variante) => (slug?: string) =>
  slug ? `/beispiel/kollektion-${variante}/${slug}` : `/beispiel/kollektion-${variante}`;

/** A detail from a kitchen's gallery that is not its cover. */
function detailOf(kitchen: Project) {
  return (kitchen.bildergalerie ?? []).find((frame) => photoKey(frame.src) !== photoKey(kitchen.image) && !frame.portrait);
}

/** A kitchen of the collection whose photo the head does not show already. */
function freshKitchen(entry: KollektionEntry, skip = 0) {
  return entry.kitchens.filter((kitchen) => photoKey(kitchen.image) !== photoKey(photoOf(entry)))[skip];
}

export function VorschauUebersicht({ data, locale, variante }: { data: KollektionOverview; locale: Locale; variante: Variante }) {
  const copy = kollektionCopy(locale);
  const href = vorschauHref(variante);

  if (variante === "a") {
    const items: BuehnenEintrag[] = data.entries.map((entry) => {
      const kitchen = freshKitchen(entry);
      return {
        id: entry.slug,
        name: entry.name,
        photo: kitchen ? { src: kitchen.image, srcSet: kitchen.srcSet, alt: kitchen.title } : { src: photoOf(entry), alt: entry.title },
        line: entry.zeile,
        text: entry.text,
        note: entry.kitchens.length ? copy.count(entry.kitchens.length) : undefined,
        thumbs: entry.kitchens
          .filter((item) => item !== kitchen)
          .slice(0, 4)
          .map((item) => ({ href: `/projekte/${item.slug}`, title: item.title, image: item.image })),
        links: [
          { href: href(entry.slug), label: copy.open(entry.title), primary: true },
          ...(entry.kitchens.length ? [{ href: kollektionHref(entry.slug), label: entry.linkLabel }] : []),
        ],
      };
    });
    return (
      <main className="bg-paper text-ink">
        <KollektionKopf data={data} locale={locale} hrefOf={href} />
        <Buehne items={items} label={data.title} />
        <KollektionSchluss data={data} locale={locale} />
      </main>
    );
  }

  return (
    <main className="bg-paper text-ink">
      <KollektionKopf data={data} locale={locale} hrefOf={href} />
      {data.entries.map((entry, index) => {
        const kitchen = freshKitchen(entry);
        const second = freshKitchen(entry, 1);
        const small = second ? { src: second.image, srcSet: second.srcSet, alt: second.title } : kitchen ? detailOf(kitchen) : undefined;
        return (
          <EditorialKapitel
            key={entry.slug}
            id={`kapitel-${entry.slug}`}
            name={entry.name}
            line={entry.line}
            text={entry.text}
            flip={index % 2 === 1}
            big={kitchen ? { src: kitchen.image, srcSet: kitchen.srcSet, alt: kitchen.title } : { src: photoOf(entry), alt: entry.title }}
            small={small}
            links={[
              { href: href(entry.slug), label: copy.open(entry.title) },
              ...(entry.kitchens.length ? [{ href: kollektionHref(entry.slug), label: entry.linkLabel }] : []),
            ]}
          />
        );
      })}
      <KollektionSchluss data={data} locale={locale} />
    </main>
  );
}

export function VorschauSeite({
  entry,
  data,
  locale,
  variante,
}: {
  entry: KollektionEntry;
  data: KollektionOverview;
  locale: Locale;
  variante: Variante;
}) {
  const copy = kollektionCopy(locale);
  const href = vorschauHref(variante);
  const kitchens = entry.kitchens.filter((kitchen) => photoKey(kitchen.image) !== photoKey(photoOf(entry)));

  if (variante === "a") {
    const items: BuehnenEintrag[] = kitchens.slice(0, 8).map((kitchen) => {
      const detail = detailOf(kitchen);
      return {
        id: kitchen.slug,
        name: kitchen.title,
        meta: kitchen.place,
        photo: { src: kitchen.image, srcSet: kitchen.srcSet, alt: kitchen.title },
        line: kitchen.place,
        text: kitchen.intro,
        thumbs: detail ? [{ href: `/projekte/${kitchen.slug}`, title: kitchen.title, image: detail.src }] : undefined,
        links: [
          { href: `/projekte/${kitchen.slug}`, label: copy.toKitchen, primary: true },
          { href: kollektionHref(entry.slug), label: entry.linkLabel },
        ],
      };
    });
    return (
      <main className="bg-paper">
        <KollektionSeitenKopf entry={entry} data={data} locale={locale} hrefOf={href} />
        {items.length ? <Buehne items={items} label={copy.references} big={false} /> : null}
        <KollektionSchluss data={data} locale={locale} />
      </main>
    );
  }

  return (
    <main className="bg-paper">
      <KollektionSeitenKopf entry={entry} data={data} locale={locale} hrefOf={href} />
      {kitchens.length ? (
        <EditorialIndex
          title={copy.references}
          count={copy.count(entry.kitchens.length)}
          all={{ href: kollektionHref(entry.slug), label: entry.linkLabel }}
          rows={kitchens.slice(0, 12).map((kitchen, index) => ({
            href: `/projekte/${kitchen.slug}`,
            title: kitchen.title,
            meta: kitchen.place,
            // A large photo before the first row and then every fourth.
            photo: index % 4 === 0 ? { src: kitchen.image, srcSet: kitchen.srcSet, alt: kitchen.title } : undefined,
            right: Math.floor(index / 4) % 2 === 1,
          }))}
        />
      ) : null}
      <KollektionSchluss data={data} locale={locale} />
    </main>
  );
}
