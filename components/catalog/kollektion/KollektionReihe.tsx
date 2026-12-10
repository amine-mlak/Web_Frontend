import type { ReactNode } from "react";
import LocaleLink from "@/components/LocaleLink";
import SlideRow from "@/components/beispiel/SlideRow";
import { Frame } from "@/components/catalog/Frame";
import type { Project } from "@/lib/catalog";

/**
 * Reference kitchens as a row that slides sideways (the row of the start page): arrows on wide
 * screens, swipe on a phone. Each card shows the kitchen tall, its name, and under it the
 * collection and the place as far as they are known.
 */
export default function KollektionReihe({
  id,
  title,
  kitchens,
  collectionOf,
  more,
  tone = "paper",
}: {
  id: string;
  title: string;
  kitchens: Project[];
  /** "Kollektion Pro" for a kitchen, shown under its name. */
  collectionOf?: (kitchen: Project) => string;
  more?: ReactNode;
  tone?: "paper" | "karte";
}) {
  if (kitchens.length === 0) {
    return null;
  }
  return (
    <section
      className={`px-5 py-20 sm:px-8 lg:px-gutter lg:py-28 ${tone === "karte" ? "bg-karte" : "bg-paper"}`}
      aria-labelledby={id}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 id={id} data-rise="" className="t-title max-w-2xl text-ink">
          {title}
        </h2>
        {more}
      </div>
      <div className="mt-12 lg:mt-14">
        <SlideRow label={title} arrowClass="top-[calc(50%-44px)]" perRow={3}>
          {kitchens.map((kitchen) => {
            const collection = collectionOf?.(kitchen);
            return (
              <LocaleLink key={kitchen.slug} href={`/projekte/${kitchen.slug}`} className="group block">
                <Frame
                  src={kitchen.image}
                  srcSet={kitchen.srcSet}
                  alt={kitchen.title}
                  className="aspect-[4/5]"
                  imgClassName="transition-opacity duration-300 group-hover:opacity-90"
                  sizes="(min-width: 861px) 31vw, 82vw"
                />
                <p className="mt-5 font-serif text-[24px] leading-[1.2] text-ink">{kitchen.title}</p>
                {collection || kitchen.place ? (
                  <p className="mt-2 font-sans text-[14px] text-muted">
                    {collection ? <span className="text-bronze">{collection}</span> : null}
                    {collection && kitchen.place ? <span aria-hidden className="mx-2 text-line">|</span> : null}
                    {kitchen.place}
                  </p>
                ) : null}
              </LocaleLink>
            );
          })}
        </SlideRow>
      </div>
    </section>
  );
}
