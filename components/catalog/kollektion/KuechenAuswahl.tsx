"use client";

import { useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

export type AuswahlKueche = { href: string; title: string; place?: string; image: string; srcSet?: string };

/**
 * A large photo with small pictures beside it that change it, after the product block on
 * SieMatic's style world pages (photo on the left; title, text, a row of small pictures and one
 * dark button on the right). Here the small pictures are the collection's kitchens; the chosen
 * one shows large with its name and place, and its button leads to it.
 */
export default function KuechenAuswahl({
  title,
  count,
  kitchens,
  all,
  open,
}: {
  title: string;
  /** "33 Referenzen". */
  count?: string;
  kitchens: AuswahlKueche[];
  /** The link to every kitchen of the collection. */
  all: { href: string; label: string };
  /** "Zur Küche". */
  open: string;
}) {
  const [chosen, setChosen] = useState(0);
  const shown = kitchens.slice(0, 6);
  const current = shown[chosen] ?? shown[0];
  if (!current) {
    return null;
  }
  return (
    <section className="bg-paper px-5 py-24 sm:px-8 lg:py-36" aria-labelledby="kuechen-auswahl">
      <div className="mx-auto grid max-w-[68rem] gap-x-8 gap-y-10 md:grid-cols-2 md:items-center">
        <div className="photo-mood relative aspect-square overflow-hidden bg-karte">
          {shown.map((kitchen, index) => (
            <CmsImage
              key={kitchen.href}
              src={kitchen.image}
              srcSet={kitchen.srcSet}
              alt={index === chosen ? kitchen.title : ""}
              aria-hidden={index === chosen ? undefined : true}
              fill
              loading={index === 0 ? undefined : "lazy"}
              sizes="(max-width: 768px) 100vw, 34rem"
              className={cn(
                "object-cover transition-opacity duration-500 motion-reduce:transition-none",
                index === chosen ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
        <div>
          <h2 id="kuechen-auswahl" className="font-serif text-[30px] leading-[1.2] font-normal text-ink lg:text-[34px]">
            {title}
          </h2>
          {count ? <p className="mt-3 font-sans text-[15px] text-muted">{count}</p> : null}
          <p className="mt-6 font-sans text-[17px] leading-[1.5] text-ink" aria-live="polite">
            <LocaleLink href={current.href} className="hover:underline">
              {current.title}
            </LocaleLink>
            {current.place ? <span className="block text-[15px] text-muted">{current.place}</span> : null}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {shown.map((kitchen, index) => (
              <li key={kitchen.href}>
                <button
                  type="button"
                  onClick={() => setChosen(index)}
                  aria-pressed={index === chosen}
                  aria-label={kitchen.title}
                  className={cn(
                    "relative block size-14 cursor-pointer overflow-hidden outline-offset-2 transition-opacity lg:size-16",
                    index === chosen ? "outline outline-1 outline-ink" : "opacity-80 hover:opacity-100",
                  )}
                >
                  <CmsImage src={kitchen.image} alt="" fill loading="eager" sizes="64px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <LocaleLink
              href={current.href}
              className="inline-block rounded-full bg-ink px-5 py-2.5 font-sans text-[15px] text-paper transition-colors hover:bg-black"
            >
              {open}
            </LocaleLink>
            <LocaleLink href={all.href} className="btn-quiet">
              {all.label}
            </LocaleLink>
          </div>
        </div>
      </div>
    </section>
  );
}
