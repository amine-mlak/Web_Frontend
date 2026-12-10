"use client";

import { useRef, type CSSProperties } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { clamp, useScrollFrame } from "@/components/catalog/kollektion/scroll";

export type GalerieFoto = { src: string; srcSet?: string; alt: string; href: string; kitchen: string };

/** Where the small photo sits in its light panel, in turn (top offset in % of the screen height). */
const SMALL_TOP = ["22%", "48%", "12%", "38%"];

/**
 * Kitchen photos in a band that moves sideways while the page scrolls down, after the gallery on
 * SieMatic's style world pages: the section stays on screen, large photos the full height of the
 * screen alternate with light panels that hold one small photo at changing heights, without
 * captions on the photos. Each photo leads to its kitchen. On phones and without motion it is a
 * row to swipe.
 */
export default function QuerGalerie({ photos, label }: { photos: GalerieFoto[]; label: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useScrollFrame(sectionRef, (box, screen) => {
    const track = trackRef.current;
    if (!track) return;
    if (window.innerWidth < 1024) {
      track.style.transform = "";
      return;
    }
    const travel = Math.max(0, track.scrollWidth - window.innerWidth);
    const progress = clamp(-box.top / Math.max(1, box.height - screen));
    track.style.transform = `translate3d(${-travel * progress}px, 0, 0)`;
  });

  // Pairs: a large photo, then a panel with a small one.
  const pairs: { large: GalerieFoto; small?: GalerieFoto }[] = [];
  // Four pairs at most: the band is a walk past, not the whole list.
  for (let index = 0; index < Math.min(photos.length, 8); index += 2) {
    pairs.push({ large: photos[index], small: photos[index + 1] });
  }
  if (pairs.length === 0) {
    return null;
  }
  // One pair is 55vw + 30vw wide; the section scrolls as long as the band is wider than the screen.
  const style = { "--pairs": pairs.length } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      style={style}
      aria-label={label}
      className="bg-cream lg:h-[calc(100svh+var(--pairs)*85vw-100vw)] lg:motion-reduce:h-auto"
    >
      <div className="overflow-x-auto [scrollbar-width:none] lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden lg:motion-reduce:static lg:motion-reduce:h-[80svh] lg:motion-reduce:overflow-x-auto [&::-webkit-scrollbar]:hidden">
        <div ref={trackRef} className="flex h-[70svh] w-max will-change-transform lg:h-full">
          {pairs.map((pair, index) => (
            <div key={pair.large.src} className="flex h-full">
              <LocaleLink
                href={pair.large.href}
                aria-label={pair.large.kitchen}
                className="photo-mood relative block h-full w-[86vw] shrink-0 lg:w-[55vw]"
              >
                <CmsImage
                  src={pair.large.src}
                  srcSet={pair.large.srcSet}
                  alt={pair.large.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 55vw, 86vw"
                  className="object-cover"
                />
              </LocaleLink>
              {pair.small ? (
                <div className="relative h-full w-[60vw] shrink-0 lg:w-[30vw]">
                  <LocaleLink
                    href={pair.small.href}
                    aria-label={pair.small.kitchen}
                    className="photo-mood absolute left-1/2 block aspect-[3/4] w-[70%] -translate-x-1/2 lg:w-[56%]"
                    style={{ top: SMALL_TOP[index % SMALL_TOP.length] }}
                  >
                    <CmsImage
                      src={pair.small.src}
                      srcSet={pair.small.srcSet}
                      alt={pair.small.alt}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 17vw, 42vw"
                      className="object-cover"
                    />
                  </LocaleLink>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
