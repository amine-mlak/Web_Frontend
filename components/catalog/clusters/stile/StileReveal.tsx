"use client";

import { useEffect, useRef, useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";
import css from "./stile.module.css";

export type StileRevealStyle = {
  href: string;
  title: string;
  text?: string;
  statement?: string;
  facts: { value: string; label: string }[];
  photo: string;
  alt: string;
  kitchen?: { href: string; title: string };
  more: string;
};

/**
 * The seven styles. On wide screens the texts scroll past one photo panel that stays under the
 * header and cross-fades to the style in view; a thin line of seven parts above the photo shows
 * where the visitor is. On phones each style has its own photo above its text.
 */
export default function StileReveal({ styles, kitchenLabel }: { styles: StileRevealStyle[]; kitchenLabel: string }) {
  const blocks = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    // A style counts as in view while it crosses the middle of the screen.
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocks.current.forEach((block) => block && watch.observe(block));
    return () => watch.disconnect();
  }, []);

  const shown = styles[active] ?? styles[0];

  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="min-w-0">
        {styles.map((style, index) => (
          <article
            key={style.href}
            ref={(node) => {
              blocks.current[index] = node;
            }}
            data-index={index}
            aria-labelledby={`stil-${index}`}
            className={cn(css.revealBlock, "border-t border-line lg:flex lg:flex-col lg:justify-center")}
          >
            {/* Phones: the style's own photo above its text. */}
            <div className="photo-mood relative aspect-[4/3] overflow-hidden bg-nacht lg:hidden">
              <CmsImage src={style.photo} alt={style.alt} fill sizes="100vw" className="object-cover" />
              {style.kitchen ? (
                <p className="absolute bottom-4 left-5 right-20 z-[1] font-sans text-[14px] leading-snug text-paper/90 sm:left-8">
                  {kitchenLabel}: {style.kitchen.title}
                </p>
              ) : null}
            </div>
            <div
              className={cn(
                "px-5 py-10 transition-opacity duration-500 motion-reduce:transition-none sm:px-8 lg:py-12 lg:pr-14 lg:pl-edge",
                index === active ? "lg:opacity-100" : "lg:opacity-35",
              )}
            >
              <h2 id={`stil-${index}`} className="t-section text-ink">
                <LocaleLink href={style.href}>{style.title}</LocaleLink>
              </h2>
              {style.text ? <p className="t-lede mt-4 max-w-lg text-ink/85">{style.text}</p> : null}
              {style.statement ? <p className="mt-4 max-w-lg font-sans text-[16px] leading-[1.7] text-muted">{style.statement}</p> : null}
              {style.facts.length ? (
                <dl className="mt-6 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-ink pt-5">
                  {style.facts.map((fact) => (
                    <div key={`${fact.value}-${fact.label}`}>
                      <dt className="font-serif text-[22px] leading-[1.15] text-ink xl:text-[24px]">{fact.value}</dt>
                      <dd className="mt-0.5 font-sans text-[14px] leading-[1.5] text-muted">{fact.label}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <LocaleLink href={style.href} className="btn-quiet mt-7">
                {style.more} <span aria-hidden="true">→</span>
              </LocaleLink>
            </div>
          </article>
        ))}
      </div>

      {/* Wide screens: one photo that stays while the texts pass. */}
      <div className="relative hidden lg:block">
        <div className={cn(css.revealPanel, "photo-mood overflow-hidden bg-nacht")}>
          {styles.map((style, index) => (
            <div
              key={style.href}
              data-on={index === active ? "" : undefined}
              aria-hidden={index !== active}
              className={cn(css.revealLayer, "absolute inset-0")}
            >
              <CmsImage
                src={style.photo}
                alt={index === active ? style.alt : ""}
                fill
                loading={index < 2 ? "eager" : "lazy"}
                sizes="58vw"
                className={cn(css.revealImg, "object-cover")}
              />
            </div>
          ))}
          <span className={css.heroShade} aria-hidden />
          {/* Where the visitor is: seven parts, the current one filled. */}
          <ol className="absolute inset-x-8 top-7 z-[1] flex gap-1.5" aria-hidden>
            {styles.map((style, index) => (
              <li key={style.href} className={cn("h-0.5 flex-1 transition-colors duration-500", index <= active ? "bg-paper" : "bg-paper/30")} />
            ))}
          </ol>
          <div className="absolute inset-x-8 bottom-8 z-[1] text-paper">
            <p className="font-serif text-[34px] leading-tight xl:text-[42px]">{shown?.title}</p>
            {shown?.kitchen ? (
              <p className="mt-2 font-sans text-[14px] text-paper/80">
                <LocaleLink href={shown.kitchen.href} className="text-paper underline decoration-messing underline-offset-4">
                  {kitchenLabel}: {shown.kitchen.title}
                </LocaleLink>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
