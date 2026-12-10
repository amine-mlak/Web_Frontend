"use client";

import { useRef } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { clamp, useScrollFrame } from "@/components/catalog/kollektion/scroll";

export type SaeulenFoto = { src: string; srcSet?: string; alt: string; href: string; kitchen: string };

/** Photo shapes down a column, so the three columns never line up. */
const SHAPES = [
  ["aspect-[4/5]", "aspect-[4/3]", "aspect-[1/1]"],
  ["aspect-[4/3]", "aspect-[4/5]", "aspect-[4/3]"],
  ["aspect-[1/1]", "aspect-[4/3]", "aspect-[4/5]"],
];

/**
 * Details from a collection's kitchens in three columns that drift against each other while the
 * section passes (pattern of the "animated scroll gallery" on 21st.dev): the outer columns move up,
 * the middle one down. Each photo names its kitchen and leads to it. Phones: two still columns.
 */
export default function SaeulenGalerie({ photos, label }: { photos: SaeulenFoto[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollFrame(ref, (box, screen, element) => {
    const wide = window.innerWidth >= 1024;
    const progress = clamp((screen - box.top) / (screen + box.height));
    const shift = (progress - 0.5) * 160;
    [...element.children].forEach((column, index) => {
      (column as HTMLElement).style.transform = wide ? `translate3d(0, ${index === 1 ? shift : -shift}px, 0)` : "";
    });
  });

  if (photos.length === 0) {
    return null;
  }
  const columns = [0, 1, 2].map((column) => photos.filter((_, index) => index % 3 === column));

  return (
    <section className="overflow-hidden bg-karte px-5 py-20 sm:px-8 lg:px-gutter lg:py-40" aria-label={label}>
      <div ref={ref} className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
        {columns.map((column, columnIndex) => (
          <ul
            key={columnIndex}
            className={`flex flex-col gap-4 will-change-transform lg:gap-6 ${columnIndex === 2 ? "hidden lg:flex" : ""} ${columnIndex === 1 ? "lg:mt-24" : ""}`}
          >
            {column.map((photo, index) => (
              <li key={photo.src}>
                <LocaleLink href={photo.href} className="group block">
                  <span className={`photo-mood relative block overflow-hidden bg-nacht ${SHAPES[columnIndex][index % 3]}`}>
                    <CmsImage
                      src={photo.src}
                      srcSet={photo.srcSet}
                      alt={photo.alt}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1024px) 31vw, 46vw"
                      className="object-cover transition-opacity duration-300 group-hover:opacity-85"
                    />
                  </span>
                  <span className="mt-2.5 block font-sans text-[13px] text-muted group-hover:text-ink lg:text-[14px]">{photo.kitchen}</span>
                </LocaleLink>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
