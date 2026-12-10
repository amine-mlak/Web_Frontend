"use client";

import { useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

export type BuehnenEintrag = {
  id: string;
  /** The name in the list ("Pro", or a kitchen's name). */
  name: string;
  /** A small line under the name in the list (a kitchen's place). */
  meta?: string;
  photo: { src: string; srcSet?: string; alt: string };
  /** What shows beside the photo once the entry is chosen. */
  line?: string;
  text?: string;
  note?: string;
  links: { href: string; label: string; primary?: boolean }[];
  thumbs?: { href: string; title: string; image: string }[];
};

/**
 * Preview A: one screen that works like the head above it. A list of names on the left; pointing
 * at a name, or choosing it with the keyboard, swaps the large photo, the text and the kitchens in
 * place, the way the photo strips of the head open. Almost no scrolling. On phones the names are a
 * row of buttons above the photo.
 */
export default function Buehne({
  items,
  label,
  big = true,
}: {
  items: BuehnenEintrag[];
  label: string;
  /** Large serif names (the three collections); off for a longer list of kitchens. */
  big?: boolean;
}) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  if (!current) return null;

  return (
    // At least one screen high; it grows when the text needs more room, so nothing spills over.
    <section className="bg-paper lg:flex lg:min-h-[calc(100svh-var(--header-space))]" aria-label={label}>
      <div className="grid w-full lg:grid-cols-12">
        <div className="flex min-w-0 flex-col px-5 pt-12 pb-10 sm:px-8 lg:col-span-5 lg:justify-center lg:px-gutter lg:py-12 lg:[@media(max-height:780px)]:py-6">
          {/* The names: a row of buttons on phones, a list on wide screens. */}
          <ul
            className={cn(
              "-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden",
            )}
          >
            {items.map((item, index) => {
              const on = index === active;
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(index)}
                    onMouseEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    className={cn(
                      "cursor-pointer rounded-full border px-4 py-2 text-left font-sans text-[15px] whitespace-nowrap transition-colors duration-300 lg:rounded-none lg:border-0 lg:px-0 lg:whitespace-normal",
                      on ? "border-ink bg-ink text-paper lg:bg-transparent lg:text-ink" : "border-line text-ink lg:text-ink/30 lg:hover:text-ink/60",
                      big
                        ? "lg:py-1 lg:font-serif lg:text-[clamp(56px,5.6vw,96px)] lg:leading-[1]"
                        : "lg:block lg:max-w-full lg:truncate lg:py-1.5 lg:font-serif lg:text-[22px] lg:leading-[1.25]",
                    )}
                  >
                    {item.name}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* What the chosen entry says, under the list on wide screens. */}
          <div className="mt-8 hidden min-h-[13rem] lg:block lg:[@media(max-height:780px)]:mt-5 lg:[@media(max-height:780px)]:min-h-0" aria-live="polite">
            <Detail item={current} />
          </div>
        </div>

        <div className="photo-mood relative aspect-[4/3] overflow-hidden bg-nacht lg:col-span-7 lg:aspect-auto">
          {items.map((item, index) => (
            <CmsImage
              key={item.id}
              src={item.photo.src}
              srcSet={item.photo.srcSet}
              alt={index === active ? item.photo.alt : ""}
              aria-hidden={index === active ? undefined : true}
              fill
              loading={index < 3 ? "eager" : "lazy"}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={cn(
                "object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none",
                index === active ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>

        <div className="px-5 pt-8 pb-14 sm:px-8 lg:hidden" aria-live="polite">
          <Detail item={current} />
        </div>
      </div>
    </section>
  );
}

function Detail({ item }: { item: BuehnenEintrag }) {
  return (
    <div>
      {item.line ? <p className="font-sans text-[16px] font-medium text-bronze">{item.line}</p> : null}
      {item.text ? <p className="t-lede mt-3 max-w-md text-ink/85">{item.text}</p> : null}
      {item.note ? <p className="mt-3 font-sans text-[14px] text-muted">{item.note}</p> : null}
      {item.thumbs?.length ? (
        <ul className="mt-6 flex gap-2 lg:[@media(max-height:780px)]:hidden">
          {item.thumbs.map((thumb) => (
            <li key={thumb.href}>
              <LocaleLink href={thumb.href} aria-label={thumb.title} className="relative block size-16 overflow-hidden bg-karte lg:size-[4.5rem]">
                <CmsImage src={thumb.image} alt="" fill sizes="72px" className="object-cover transition-opacity duration-300 hover:opacity-80" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      ) : null}
      {item.links.length ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {item.links.map((link) =>
            link.primary ? (
              <LocaleLink key={link.href} href={link.href} className="rounded-full bg-ink px-5 py-2.5 font-sans text-[15px] text-paper transition-colors hover:bg-black">
                {link.label}
              </LocaleLink>
            ) : (
              <LocaleLink key={link.href} href={link.href} className="btn-quiet">
                {link.label}
              </LocaleLink>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}
