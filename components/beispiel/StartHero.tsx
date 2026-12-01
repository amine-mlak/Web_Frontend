"use client";

import { useEffect, useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import type { HeroSlide } from "@/lib/strapi";

// One kitchen stays long enough to be looked at, then the next fades in over it.
const DWELL_MS = 6500;
const FADE_MS = 1800;

/**
 * The opening of the start page as it is today (large photos that follow one another), with the
 * words of BEER's change list: a small line, the headline and one sentence, all left-aligned.
 */
export default function StartHero({
  slides,
  line,
  title,
  emphasis,
  text,
  primary,
  second,
  shade = "corner",
}: {
  /** "bottom": the soft shade from below that the start page had before (.hero-scrim). */
  shade?: "corner" | "bottom";
  slides: HeroSlide[];
  line: string;
  title: string;
  emphasis: string;
  text: string;
  primary: { href: string; label: string };
  second: { href: string; label: string };
}) {
  const [index, setIndex] = useState(0);
  // Photos load one ahead of the one on screen and stay once loaded.
  const [reach, setReach] = useState(1);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = window.setTimeout(() => {
      const following = (index + 1) % slides.length;
      setIndex(following);
      setReach((current) => Math.max(current, following + 1));
    }, DWELL_MS);
    return () => window.clearTimeout(next);
  }, [index, slides.length]);

  return (
    <section
      data-site-hero=""
      className="relative isolate h-[max(118vw,32rem)] w-full overflow-hidden bg-nacht sm:h-[max(min(72vw,100svh-3.5rem),28rem)] lg:h-[max(calc(100svh-6.5rem),34rem)]"
    >
      {slides.map((slide, slideIndex) => {
        const shown = slideIndex === index;
        return (
          <div
            key={`${slide.src}-${slideIndex}`}
            className="photo-grade absolute inset-0 bg-espresso transition-opacity ease-in-out motion-reduce:transition-none"
            style={{ opacity: shown ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
            aria-hidden={!shown}
          >
            {slideIndex <= reach ? (
              <CmsImage
                src={slide.src}
                srcSet={slide.srcSet}
                alt={slide.alt}
                fill
                priority={slideIndex === 0}
                loading={slideIndex === 0 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-center"
              />
            ) : null}
          </div>
        );
      })}

      {/* Shade only in the lower left corner, where the words sit; "bottom" is the start page's own. */}
      <div
        className={
          shade === "bottom"
            ? "hero-scrim pointer-events-none absolute inset-0"
            : "pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,rgb(0_0_0/0.62)_0%,rgb(0_0_0/0.24)_40%,rgb(0_0_0/0)_64%)]"
        }
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex items-end px-5 pb-10 md:px-12 md:pb-16 lg:pb-20">
        <div className="max-w-[40rem] text-paper">
          <p className="mb-4 font-sans text-[10px] uppercase tracking-[3px] text-[#F6F3EC] md:mb-5 md:text-[11px]">{line}</p>
          <h1 className="font-serif text-[36px] font-medium leading-[1.08] text-paper md:text-[48px] xl:text-[58px]">
            {title} <em style={{ fontStyle: "italic" }}>{emphasis}</em>
          </h1>
          <p className="mt-4 max-w-[30rem] font-sans text-[15px] font-light leading-[1.7] text-[#F1EEE7] md:mt-5 md:text-[17px]">{text}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <LocaleLink
              href={primary.href}
              className="inline-block rounded-full bg-paper px-[26px] py-3 font-sans text-[14px] !text-ink transition-colors hover:bg-white"
            >
              {primary.label}
            </LocaleLink>
            <LocaleLink href={second.href} className="border-b border-paper/70 pb-[3px] font-sans text-[14px] !text-paper hover:border-paper">
              {second.label}
            </LocaleLink>
          </div>
        </div>
      </div>
    </section>
  );
}
