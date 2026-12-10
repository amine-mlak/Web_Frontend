"use client";

import { useRef } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import { clamp, useScrollFrame } from "@/components/catalog/kollektion/scroll";
import { cn } from "@/lib/utils";

export type StapelKarte = {
  slug: string;
  name: string;
  line: string;
  text: string;
  level: number;
  href: string;
  /** "Kollektion Pro ansehen". */
  open: string;
  examples?: { href: string; label: string };
  /** "33 Referenzen". */
  count?: string;
  photo: { src: string; alt: string };
};

/**
 * Pure, Pro and Premium as three photo cards that stack while the page scrolls (pattern of the
 * "scroll stacking cards" on 21st.dev): each card stays under the header, the next one slides over
 * it, and the one below steps back and darkens, peeking out above like a deck. Without motion,
 * and on phones, the cards simply follow each other.
 */
export default function KollektionStapel({
  cards,
  current,
  label,
}: {
  cards: StapelKarte[];
  /** On a collection's own page: its card has no link to itself. */
  current?: string;
  label: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);

  useScrollFrame(listRef, (_box, _screen, list) => {
    const items = [...list.children] as HTMLElement[];
    items.forEach((item, index) => {
      const next = items[index + 1];
      const card = item.firstElementChild as HTMLElement | null;
      if (!card) return;
      if (!next) {
        card.style.setProperty("--cover", "0");
        return;
      }
      // How far the next card has slid over this one: 0 just below, 1 fully on top.
      const top = item.getBoundingClientRect().top;
      const nextTop = next.getBoundingClientRect().top;
      const height = item.offsetHeight || 1;
      card.style.setProperty("--cover", String(clamp(1 - (nextTop - top) / height)));
    });
  });

  return (
    <ol ref={listRef} aria-label={label} className="px-3 pb-3 sm:px-4 lg:pb-[12vh]">
      {cards.map((card, index) => {
        const here = card.slug === current;
        return (
          <li
            key={card.slug}
            className="lg:sticky"
            style={{ top: `calc(var(--header-space) + ${index * 18}px + 12px)` }}
            aria-current={here ? "page" : undefined}
          >
            <article
              className={cn(
                "relative isolate mt-3 flex min-h-[78svh] origin-top items-end overflow-hidden bg-nacht text-paper sm:mt-4 lg:h-[calc(100svh-var(--header-space)-5rem)] lg:min-h-0",
                "lg:[transform:scale(calc(1-var(--cover,0)*0.05))] lg:[filter:brightness(calc(1-var(--cover,0)*0.4))]",
                here && "outline outline-2 -outline-offset-2 outline-messing",
              )}
              aria-labelledby={`stapel-${card.slug}`}
            >
              <CmsImage
                src={card.photo.src}
                alt={card.photo.alt}
                fill
                loading={index === 0 ? undefined : "lazy"}
                sizes="100vw"
                className="-z-10 object-cover"
              />
              <div className="absolute inset-0 -z-10 bg-black/25" aria-hidden />
              <div className="chapter-scrim absolute inset-0 -z-10" aria-hidden />

              <div className="grid w-full gap-8 px-6 pt-24 pb-8 sm:px-10 lg:grid-cols-12 lg:items-end lg:px-14 lg:pb-14">
                <div className="lg:col-span-7">
                  <LevelSteps level={card.level} />
                  <h2
                    id={`stapel-${card.slug}`}
                    className="mt-4 font-serif text-[72px] leading-[0.9] font-medium tracking-[-0.015em] sm:text-[104px] lg:text-[clamp(104px,11vw,168px)]"
                  >
                    {card.name}
                  </h2>
                  {card.line ? <p className="mt-4 font-sans text-[17px] font-medium text-messing">{card.line}</p> : null}
                </div>
                <div className="lg:col-span-5">
                  {card.text ? <p className="t-lede max-w-md text-paper/90">{card.text}</p> : null}
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {here ? null : (
                      <LocaleLink
                        href={card.href}
                        className="rounded-full bg-paper px-5 py-2.5 font-sans text-[15px] text-ink transition-colors hover:bg-messing"
                      >
                        {card.open}
                      </LocaleLink>
                    )}
                    {card.examples ? (
                      <LocaleLink
                        href={card.examples.href}
                        className="font-sans text-[15px] text-paper underline decoration-messing underline-offset-[6px] hover:text-messing"
                      >
                        {card.examples.label}
                      </LocaleLink>
                    ) : null}
                  </div>
                  {card.count ? <p className="mt-4 font-sans text-[14px] text-paper/65">{card.count}</p> : null}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
