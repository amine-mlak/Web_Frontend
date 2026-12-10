"use client";

import { useRef, useState, type CSSProperties } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { clamp, useScrollFrame } from "@/components/catalog/kollektion/scroll";
import { cn } from "@/lib/utils";

export type QuerKueche = {
  href: string;
  title: string;
  image: string;
  srcSet?: string;
  place?: string;
  /** The collection's slug and title ("pro", "Kollektion Pro"). */
  collection: { slug: string; title: string };
};

/**
 * Reference kitchens in one row that moves sideways while the page scrolls down (pattern of the
 * scroll-linked horizontal gallery of motion.dev, on 21st.dev): on wide screens the section stays
 * under the header and its scroll length is the row's width, worked out in CSS so nothing jumps.
 * Chips above show all kitchens or one collection's. On phones and without motion it is a row to
 * swipe.
 */
export default function QuerReihe({
  title,
  kitchens,
  all,
  more,
}: {
  title: string;
  kitchens: QuerKueche[];
  /** "Alle Referenzen": the chip for every collection, and the link under the row. */
  all: { label: string; href: string };
  /** Per collection slug, the link under the row once that collection is chosen. */
  more?: Record<string, { href: string; label: string }>;
}) {
  const [chosen, setChosen] = useState<string>("");
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  // Ten at most: the row is a walk past, the link under it leads to all of them.
  const shown = (chosen ? kitchens.filter((kitchen) => kitchen.collection.slug === chosen) : kitchens).slice(0, 10);
  const collections = [...new Map(kitchens.map((kitchen) => [kitchen.collection.slug, kitchen.collection])).values()];
  const link = chosen ? more?.[chosen] : undefined;

  useScrollFrame(
    sectionRef,
    (box, screen) => {
      const track = trackRef.current;
      if (!track || window.innerWidth < 1024) {
        if (track) track.style.transform = "";
        return;
      }
      // The last card ends one gutter before the right edge, like the first starts after one.
      const last = track.lastElementChild as HTMLElement | null;
      const gutter = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const travel = Math.max(0, (last ? last.offsetLeft + last.offsetWidth : 0) + gutter - track.clientWidth);
      const progress = clamp(-box.top / Math.max(1, box.height - screen));
      track.style.transform = `translate3d(${-travel * progress}px, 0, 0)`;
    },
    [shown.length],
  );

  // Scroll length on wide screens: one screen plus the row's overflow (card width + gap, per kitchen).
  const style = { "--cards": shown.length } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      style={style}
      className="bg-paper lg:motion-reduce:h-auto lg:h-[max(100svh,calc(100svh+var(--cards)*(var(--card-w)+1.5rem)+10rem-100vw))] [--card-w:min(27vw,33svh)]"
      aria-labelledby="quer-titel"
    >
      <div className="py-20 lg:sticky lg:top-[var(--header-space)] lg:flex lg:h-[calc(100svh-var(--header-space))] lg:flex-col lg:justify-center lg:overflow-hidden lg:py-0 lg:motion-reduce:static lg:motion-reduce:h-auto lg:motion-reduce:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5 sm:px-8 lg:px-gutter">
          <h2 id="quer-titel" className="t-title max-w-xl text-ink lg:max-w-none">
            {title}
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
            {[{ slug: "", title: all.label }, ...collections].map((item) => (
              <button
                key={item.slug || "alle"}
                type="button"
                aria-pressed={chosen === item.slug}
                onClick={() => setChosen(item.slug)}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-1.5 font-sans text-[15px] transition-colors duration-300",
                  chosen === item.slug ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink",
                )}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>

        <ul
          ref={trackRef}
          className="mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 [scrollbar-width:none] sm:px-8 lg:mt-8 lg:snap-none lg:gap-6 lg:overflow-visible lg:px-gutter lg:will-change-transform lg:motion-reduce:snap-x lg:motion-reduce:overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {shown.map((kitchen) => (
            <li key={kitchen.href} className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[var(--card-w)]">
              <LocaleLink href={kitchen.href} className="group block">
                <span className="photo-mood relative block aspect-[5/6] overflow-hidden bg-karte">
                  <CmsImage
                    src={kitchen.image}
                    srcSet={kitchen.srcSet}
                    alt={kitchen.title}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1024px) 27vw, 78vw"
                    className="object-cover transition-opacity duration-300 group-hover:opacity-85"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-paper/90 px-3 py-1 font-sans text-[13px] text-ink">
                    {kitchen.collection.title}
                  </span>
                </span>
                <span className="mt-4 block font-serif text-[22px] leading-[1.2] text-ink">{kitchen.title}</span>
                {kitchen.place ? <span className="mt-1 block font-sans text-[14px] text-muted">{kitchen.place}</span> : null}
              </LocaleLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 px-5 sm:px-8 lg:px-gutter">
          <LocaleLink href={link?.href ?? all.href} className="btn-quiet">
            {link?.label ?? all.label}
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}
