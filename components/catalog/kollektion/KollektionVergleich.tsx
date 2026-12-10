"use client";

import { useEffect, useRef, useState } from "react";
import LocaleLink from "@/components/LocaleLink";
import CmsImage from "@/components/CmsImage";
import { Frame } from "@/components/catalog/Frame";
import LevelSteps from "@/components/catalog/kollektion/LevelSteps";
import { cn } from "@/lib/utils";

export type VergleichEntry = {
  slug: string;
  title: string;
  name: string;
  line: string;
  text: string;
  level: number;
  href: string;
  /** "Kollektion Pro ansehen". */
  open: string;
  /** The way to the reference list with this collection chosen, when it has kitchens. */
  examples?: { href: string; label: string };
  /** "12 Referenzen". */
  count?: string;
  photo: { src: string; alt: string; kitchen?: { href: string; label: string } };
  thumbs: { href: string; title: string; image: string }[];
};

/**
 * Pure, Pro and Premium one after the other on dark ground. On wide screens the photo stays in
 * place while the three texts pass beside it, and it changes to the collection being read; the
 * text being read is bright, the others step back. On phones each collection has its own photo.
 */
export default function KollektionVergleich({
  entries,
  heading,
  question,
}: {
  entries: VergleichEntry[];
  heading: string;
  question?: string;
}) {
  const [active, setActive] = useState(0);
  const chapters = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (seen) => {
        for (const item of seen) {
          if (item.isIntersecting) {
            setActive(Number((item.target as HTMLElement).dataset.index));
          }
        }
      },
      // A chapter counts as read while it crosses the middle of the screen.
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const chapter of chapters.current) {
      if (chapter) observer.observe(chapter);
    }
    return () => observer.disconnect();
  }, []);

  const current = entries[active] ?? entries[0];

  return (
    <section className="bg-nacht text-paper" aria-labelledby="kollektion-vergleich">
      <div className="px-5 pt-20 sm:px-8 lg:px-gutter lg:pt-28">
        <h2 id="kollektion-vergleich" data-rise="" className="t-title max-w-3xl text-paper">
          {heading}
        </h2>
        {question ? <p className="t-lede mt-5 max-w-xl text-paper/70">{question}</p> : null}
      </div>

      <div className="px-5 pb-16 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-x-16 lg:px-gutter lg:pb-24">
        {/* The photo that stays: one per collection, the one being read is shown. */}
        <div className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-[calc(var(--header-space)+2.5rem)] mt-16 h-[calc(100svh-var(--header-space)-5rem)] max-h-[54rem]">
            <div className="photo-mood relative h-full overflow-hidden bg-espresso">
              {entries.map((entry, index) => (
                <CmsImage
                  key={entry.slug}
                  src={entry.photo.src}
                  alt={index === active ? entry.photo.alt : ""}
                  aria-hidden={index === active ? undefined : true}
                  fill
                  // Only three photos: all load at once, so a quick scroll never shows the last one.
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className={cn(
                    "object-cover transition-[opacity,scale] duration-[900ms] ease-out motion-reduce:transition-none",
                    index === active ? "scale-100 opacity-100" : "scale-[1.03] opacity-0",
                  )}
                />
              ))}
              <div className="hero-scrim absolute inset-0" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-7">
                <p className="flex items-end gap-4">
                  <LevelSteps level={current.level} />
                  <span className="font-serif text-[30px] leading-none text-paper">{current.name}</span>
                </p>
                {current.photo.kitchen ? (
                  <LocaleLink
                    href={current.photo.kitchen.href}
                    className="max-w-[16rem] text-right font-sans text-[14px] leading-snug text-paper/85 underline decoration-messing underline-offset-4"
                  >
                    {current.photo.kitchen.label}
                  </LocaleLink>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          {entries.map((entry, index) => (
            <article
              key={entry.slug}
              ref={(node) => {
                chapters.current[index] = node;
              }}
              data-index={index}
              className={cn(
                "flex flex-col justify-center border-paper/12 pt-14 lg:min-h-[86svh] lg:py-24",
                index > 0 && "mt-14 border-t lg:mt-0",
                "lg:transition-opacity lg:duration-700 motion-reduce:transition-none",
                index === active ? "lg:opacity-100" : "lg:opacity-35",
              )}
              aria-labelledby={`vergleich-${entry.slug}`}
            >
              <Frame
                src={entry.photo.src}
                alt={entry.photo.alt}
                className="mb-9 aspect-[4/3] lg:hidden"
                sizes="100vw"
              />
              <LevelSteps level={entry.level} />
              <h3
                id={`vergleich-${entry.slug}`}
                className="mt-5 font-serif text-[64px] leading-[0.95] font-medium tracking-[-0.01em] text-paper sm:text-[88px] lg:text-[112px]"
              >
                <LocaleLink href={entry.href}>{entry.name}</LocaleLink>
              </h3>
              {entry.line ? <p className="mt-4 font-sans text-[16px] font-medium text-messing">{entry.line}</p> : null}
              {entry.text ? <p className="t-lede mt-4 max-w-md text-paper/85">{entry.text}</p> : null}

              {entry.thumbs.length ? (
                <ul className="mt-8 grid max-w-md grid-cols-3 gap-2.5">
                  {entry.thumbs.map((thumb) => (
                    <li key={thumb.href}>
                      <LocaleLink href={thumb.href} className="group block" aria-label={thumb.title}>
                        <span className="relative block aspect-[4/3] overflow-hidden bg-espresso">
                          <CmsImage
                            src={thumb.image}
                            alt=""
                            fill
                            loading="lazy"
                            sizes="(max-width: 1024px) 30vw, 10vw"
                            className="object-cover transition-opacity duration-300 group-hover:opacity-80"
                          />
                        </span>
                      </LocaleLink>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <LocaleLink
                  href={entry.href}
                  className="rounded-full border border-paper/60 px-5 py-2 font-sans text-[15px] text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  {entry.open}
                </LocaleLink>
                {entry.examples ? (
                  <LocaleLink
                    href={entry.examples.href}
                    className="font-sans text-[15px] text-paper/85 underline decoration-messing underline-offset-[6px] hover:text-paper"
                  >
                    {entry.examples.label}
                  </LocaleLink>
                ) : null}
              </div>
              {entry.count ? <p className="mt-4 font-sans text-[14px] text-paper/55">{entry.count}</p> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
