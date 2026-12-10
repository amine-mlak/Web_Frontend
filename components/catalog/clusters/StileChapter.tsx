"use client";

import { useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import { cn } from "@/lib/utils";
import styles from "./stile.module.css";

export type StileKitchen = { href: string; title: string; place?: string; image: string; srcSet?: string };

/**
 * One style of the Küchenstile overview: its photo large, what the style is, its key facts and the
 * kitchens from the references built in it. Pointing at (or focusing) one of those kitchens lays
 * its photo over the style's photo; leaving brings the style's photo back. The kitchens' photos
 * only load once the visitor is in the chapter.
 */
export default function StileChapter({
  index,
  title,
  href,
  photo,
  alt,
  photoKitchen,
  text,
  statement,
  facts,
  kitchens,
  kitchensTitle,
  kitchenLabel,
  more,
  flip,
  first,
}: {
  index: number;
  title: string;
  href: string;
  photo: string;
  alt: string;
  /** The reference the style's photo shows, if it is one. */
  photoKitchen?: { href: string; title: string };
  text?: string;
  statement?: string;
  facts: { value: string; label: string }[];
  kitchens: StileKitchen[];
  kitchensTitle: string;
  kitchenLabel: string;
  more: string;
  flip: boolean;
  first: boolean;
}) {
  const [active, setActive] = useState(-1);
  const [warm, setWarm] = useState(false);
  const shown = active >= 0 ? kitchens[active] : undefined;
  const headingId = `stil-${index}`;

  return (
    <section
      data-stack-panel=""
      onPointerEnter={() => setWarm(true)}
      onFocusCapture={() => setWarm(true)}
      // The photo takes the wider column, on alternating sides.
      className={cn(
        styles.panel,
        "grid border-t border-line bg-paper",
        // On laptop screens the text column is a little wider, so each chapter fits the screen height.
        flip
          ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] min-[1600px]:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
          : "lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] min-[1600px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
      )}
      aria-labelledby={headingId}
    >
      <div className={cn("relative aspect-[4/3] lg:aspect-auto lg:min-h-full", flip && "lg:order-2")}>
        {photo ? (
          <Frame
            src={photo}
            alt={alt}
            className="absolute inset-0"
            sizes="(max-width: 1024px) 100vw, 58vw"
            priority={first}
            drift
          />
        ) : null}
        {warm
          ? kitchens.map((kitchen, at) => (
              <figure
                key={kitchen.href}
                data-on={at === active ? "" : undefined}
                aria-hidden={at !== active}
                className={cn(styles.layer, "photo-mood absolute inset-0 overflow-hidden bg-nacht")}
              >
                <CmsImage src={kitchen.image} srcSet={kitchen.srcSet} alt="" fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" />
              </figure>
            ))
          : null}
        {/* Which kitchen the photo shows. */}
        {shown || photoKitchen ? (
          <p className="pointer-events-none absolute bottom-4 left-5 right-20 z-[1] font-sans text-[14px] leading-snug text-paper/90 sm:left-8 lg:right-8 lg:bottom-6">
            {kitchenLabel}: {shown ? shown.title : photoKitchen?.title}
            {shown?.place ? <span className="text-paper/70"> · {shown.place}</span> : null}
          </p>
        ) : null}
      </div>

      <div className={cn(styles.copy, "flex min-w-0 flex-col justify-center px-5 py-10 sm:px-8 lg:py-8 xl:py-10", flip ? "lg:pl-edge lg:pr-12" : "lg:pl-12 lg:pr-edge")}>
        <h2 id={headingId} className="t-section text-ink lg:text-[clamp(32px,3vw,44px)]">
          <LocaleLink href={href}>{title}</LocaleLink>
        </h2>
        {text ? <p className="t-lede mt-4 max-w-lg text-ink/85">{text}</p> : null}
        {statement ? <p className="mt-4 max-w-lg font-sans text-[16px] leading-[1.7] text-muted">{statement}</p> : null}
        {facts.length ? (
          <dl className="mt-7 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-ink pt-6 lg:mt-5 lg:gap-y-3 lg:pt-4">
            {facts.map((fact) => (
              <div key={`${fact.value}-${fact.label}`}>
                <dt className="font-serif text-[22px] leading-[1.15] text-ink xl:text-[24px]">{fact.value}</dt>
                <dd className="mt-1 font-sans text-[15px] leading-[1.5] text-muted lg:mt-0.5 lg:text-[14px]">{fact.label}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {kitchens.length ? (
          <div className="mt-8 max-w-lg lg:mt-6">
            <p className="font-sans text-[14px] text-muted">{kitchensTitle}</p>
            {/* On phones a row to swipe through, from 1024px three in a row beside the photo. */}
            <ul
              className="-mx-5 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0"
              onPointerLeave={() => setActive(-1)}
            >
              {kitchens.map((kitchen, at) => (
                <li key={kitchen.href} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
                  <LocaleLink
                    href={kitchen.href}
                    onPointerEnter={() => setActive(at)}
                    onFocus={() => setActive(at)}
                    onBlur={() => setActive(-1)}
                    className={cn(
                      "group block transition-opacity duration-500 motion-reduce:transition-none",
                      active >= 0 && active !== at && "opacity-55",
                    )}
                  >
                    <span
                      className={cn(
                        "relative block aspect-[4/3] overflow-hidden lg:aspect-[3/2] bg-karte outline-offset-2 transition-[outline-color] duration-300",
                        at === active ? "outline outline-1 outline-ink" : "outline outline-1 outline-transparent",
                      )}
                    >
                      <CmsImage src={kitchen.image} srcSet={kitchen.srcSet} alt="" fill sizes="10rem" className="object-cover" />
                    </span>
                    <span className="mt-2 block font-sans text-[13px] leading-snug text-ink group-hover:underline group-hover:underline-offset-4 lg:mt-1.5 lg:truncate" title={kitchen.title}>
                      {kitchen.title}
                    </span>
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <LocaleLink href={href} className="btn-quiet mt-8 self-start lg:mt-6">
          {more} <span aria-hidden="true">→</span>
        </LocaleLink>
      </div>
    </section>
  );
}
