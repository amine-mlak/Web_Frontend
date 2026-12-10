"use client";

import { useEffect, useRef, useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** One colour of the study: its own photo, text and the kitchens BEER built in it. */
export type FarbenKapitel = {
  slug: string;
  name: string;
  hex: string;
  href: string;
  image: string;
  text: string;
  count: number;
  kitchens: { href: string; title: string; image: string; srcSet?: string }[];
};

const PAPER = "#fbf9f5";

/** The colour laid thinly over the page's paper: the page takes on the tone without losing its light. */
function tint(hex: string, amount: number) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.replace(/./g, "$&$&") : raw;
  const mix = (at: number) => {
    const colour = parseInt(full.slice(at, at + 2), 16);
    const paper = parseInt(PAPER.slice(1 + at, 3 + at), 16);
    return Math.round(paper + (colour - paper) * amount)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${mix(0)}${mix(2)}${mix(4)}`;
}

function references(count: number, locale: Locale) {
  if (locale === "en") return `${count} ${count === 1 ? "reference" : "references"}`;
  return `${count} ${count === 1 ? "Referenz" : "Referenzen"}`;
}

/**
 * The colours one after the other, as a study in tone. On wide screens a large kitchen photo
 * stays in place while the colours pass beside it: the photo changes to the colour being read and
 * the page takes on its tone. On phones each colour has its photo above and a row of its kitchens
 * to swipe. The colour being read is found with an IntersectionObserver; only opacity and the
 * background colour change, and nothing moves for visitors who ask for less motion.
 */
export default function FarbenStudie({ chapters, locale }: { chapters: FarbenKapitel[]; locale: Locale }) {
  const en = locale === "en";
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const seen = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        let best = -1;
        let ratio = 0;
        items.current.forEach((item, index) => {
          const value = item ? (seen.get(item) ?? 0) : 0;
          if (value > ratio) {
            ratio = value;
            best = index;
          }
        });
        if (best >= 0) setActive(best);
      },
      // The band across the middle of the screen decides which colour is being read.
      { rootMargin: "-38% 0px -38% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const item of items.current) if (item) observer.observe(item);
    return () => observer.disconnect();
  }, [chapters.length]);

  const current = chapters[active] ?? chapters[0];
  if (!current) return null;
  const view = (name: string) => (en ? `See ${name.charAt(0).toLowerCase()}${name.slice(1)}` : `${name} ansehen`);

  return (
    <section
      aria-label={en ? "Kitchen colours" : "Küchenfarben"}
      className="border-t border-line transition-[background-color] duration-[900ms] ease-out motion-reduce:transition-none"
      style={{ backgroundColor: tint(current.hex, 0.16) }}
    >
      <div className="px-5 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-16 lg:px-gutter">
        {/* Wide screens: the photo of the colour being read, held in place while the text passes. */}
        <div className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-[calc(var(--header-space)+2rem)] h-[calc(100svh-var(--header-space)-4rem)] py-0">
            <div className="relative h-full overflow-hidden">
              {chapters.map((chapter, index) => (
                <Frame
                  key={chapter.slug}
                  src={chapter.image}
                  alt={index === active ? chapter.name : ""}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
                    index === active ? "opacity-100" : "opacity-0",
                  )}
                  eager={index < 2}
                  sizes="(max-width: 1024px) 100vw, 56vw"
                />
              ))}
              {/* The colours as a quiet index on the photo: where the reader is, and a way to jump. */}
              <ol className="absolute bottom-6 left-6 flex gap-2.5" aria-label={en ? "Colours on this page" : "Farben auf dieser Seite"}>
                {chapters.map((chapter, index) => (
                  <li key={chapter.slug}>
                    <a
                      href={`#farbe-${chapter.slug}`}
                      aria-current={index === active ? "true" : undefined}
                      aria-label={chapter.name}
                      className={cn(
                        "block size-6 rounded-full border transition-transform duration-500 motion-reduce:transition-none",
                        index === active ? "scale-125 border-paper" : "border-paper/60",
                      )}
                      style={{ backgroundColor: chapter.hex }}
                    />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-5">
          {chapters.map((chapter, index) => (
            <li
              key={chapter.slug}
              id={`farbe-${chapter.slug}`}
              ref={(node) => {
                items.current[index] = node;
              }}
              className={cn(
                "scroll-mt-[calc(var(--header-space)+1rem)] py-12 transition-opacity duration-700 motion-reduce:transition-none lg:flex lg:min-h-[calc(100svh-var(--header-space))] lg:flex-col lg:justify-center lg:py-20",
                index === active ? "lg:opacity-100" : "lg:opacity-35",
                index > 0 && "border-t border-ink/10 lg:border-0",
              )}
            >
              {/* Phones: the colour's photo above its name. */}
              <Frame src={chapter.image} alt={chapter.name} className="mb-7 aspect-[4/3] sm:aspect-[3/2] lg:hidden" sizes="100vw" />
              <div className="flex items-center gap-4 lg:gap-5">
                <span
                  aria-hidden
                  className="size-9 shrink-0 rounded-full border border-ink/15 shadow-[inset_0_-4px_10px_rgba(0,0,0,0.12)] sm:size-12 lg:size-16"
                  style={{ backgroundColor: chapter.hex }}
                />
                <h2 className="font-serif text-[34px] leading-[1.05] font-medium text-ink hyphens-none sm:text-[44px] lg:text-[56px]">
                  <LocaleLink href={chapter.href}>{chapter.name}</LocaleLink>
                </h2>
              </div>
              <p className="mt-5 max-w-[34rem] font-sans text-[16px] leading-[1.7] text-ink/85 lg:mt-7 lg:text-[17px] lg:leading-[1.75]">{chapter.text}</p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-sans text-[15px]">
                <LocaleLink href={chapter.href} className="border-b border-bronze pb-[3px] !text-gold hover:!text-bronze">
                  {view(chapter.name)}
                </LocaleLink>
                <span className="text-muted tabular-nums">{references(chapter.count, locale)}</span>
              </p>

              {chapter.kitchens.length ? (
                // Kitchens built in this colour: a row to swipe on phones, three small photos beside the text on wide screens.
                <ul
                  className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
                  aria-label={en ? `${chapter.name} we have built` : `${chapter.name} aus unseren Referenzen`}
                >
                  {chapter.kitchens.map((kitchen, at) => (
                    <li key={kitchen.href} className={cn("w-[44vw] shrink-0 snap-start sm:w-[30vw] lg:w-auto", at >= 3 && "lg:hidden")}>
                      <LocaleLink href={kitchen.href} className="group block">
                        <span className="relative block aspect-[4/5] overflow-hidden bg-karte">
                          <CmsImage src={kitchen.image} srcSet={kitchen.srcSet} alt={kitchen.title} fill loading="lazy" sizes="(max-width: 1024px) 44vw, 12vw" className="object-cover" />
                        </span>
                        <span className="mt-2.5 block font-sans text-[13px] leading-snug text-ink/85 lg:text-[14px] underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-ink/40">
                          {kitchen.title}
                        </span>
                      </LocaleLink>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
