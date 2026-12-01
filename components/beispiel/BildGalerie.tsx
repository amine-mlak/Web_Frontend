"use client";

import { useEffect, useRef, useState } from "react";
import CmsImage from "@/components/CmsImage";

export type GalerieBild = { src: string; srcSet?: string; alt: string };

/**
 * The picture gallery of the reference template: one large photo with the next one showing at
 * the edge, a count ("1 / 6") and two round arrows above it, the caption under each photo.
 * It moves on a click or a swipe only.
 */
export default function BildGalerie({ bilder, eyebrow, title }: { bilder: GalerieBild[]; eyebrow: string; title: string }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const first = track.firstElementChild as HTMLElement | null;
      if (!first) return;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      setIndex(Math.min(bilder.length - 1, Math.round(track.scrollLeft / (first.offsetWidth + gap))));
    };
    track.addEventListener("scroll", update, { passive: true });
    return () => track.removeEventListener("scroll", update);
  }, [bilder.length]);

  const go = (direction: 1 | -1) => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: "smooth" });
  };

  const arrow =
    "flex size-12 cursor-pointer items-center justify-center rounded-full bg-cream text-ink transition-colors hover:bg-[#E6DAC8] disabled:cursor-default disabled:opacity-40";

  return (
    <div>
      <div className="mb-7 flex items-end justify-between gap-6">
        <div>
          <p className="mb-4 font-sans text-[11px] uppercase tracking-[3px] text-bronze">{eyebrow}</p>
          <h2 className="font-serif text-[30px] font-medium leading-[1.2] text-ink md:text-[40px]">{title}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-3.5">
          <span className="mr-2 font-sans text-[13px] tracking-[1px] text-[#4A4A46]" aria-live="polite">
            {index + 1} / {bilder.length}
          </span>
          <button type="button" aria-label="Vorheriges Bild" disabled={index === 0} onClick={() => go(-1)} className={arrow}>
            <Chevron left />
          </button>
          <button type="button" aria-label="Nächstes Bild" disabled={index === bilder.length - 1} onClick={() => go(1)} className={arrow}>
            <Chevron />
          </button>
        </div>
      </div>
      <ul
        ref={trackRef}
        aria-label={title}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {bilder.map((bild, at) => (
          <li key={bild.src} className="w-[88%] shrink-0 snap-start min-[861px]:w-[75%]">
            <div className="relative aspect-[3/2] bg-karte">
              <CmsImage
                src={bild.src}
                srcSet={bild.srcSet}
                alt={bild.alt}
                fill
                loading={at === 0 ? undefined : "lazy"}
                sizes="(min-width:861px) 840px, 88vw"
                className="object-cover"
              />
            </div>
            {/* Only the photo's own caption; no "Bild 1, Bild 2" numbering (Amine, 2026-12-01). */}
            {bild.alt ? <p className="mt-3.5 font-sans text-[13px] text-[#4A4A46]">{bild.alt}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chevron({ left }: { left?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={left ? "M14.5 5.5L8 12l6.5 6.5" : "M9.5 5.5L16 12l-6.5 6.5"} />
    </svg>
  );
}
