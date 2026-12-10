"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { prefersLessMotion } from "@/components/catalog/kollektion/scroll";

export type FokusKueche = { href: string; title: string; image: string; srcSet?: string; place?: string };

/**
 * A collection's kitchens as a carousel with a focus pull (pattern of the "focus pull carousel" on
 * 21st.dev, and of bulthaup's one large photo per line with a pager): the kitchen in the middle is
 * sharp and full size, its neighbours smaller, softer and paler. Native scroll snapping, so swipe,
 * trackpad, arrows and keyboard all work; the counter says where you are.
 */
export default function FokusKarussell({
  kitchens,
  label,
  previous,
  next,
}: {
  kitchens: FokusKueche[];
  label: string;
  previous: string;
  next: string;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const middle = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let best = Infinity;
    [...track.children].forEach((child, index) => {
      const slide = child as HTMLElement;
      const centre = slide.offsetLeft + slide.offsetWidth / 2;
      const distance = Math.abs(centre - middle) / slide.offsetWidth;
      if (distance < best) {
        best = distance;
        closest = index;
      }
      if (!prefersLessMotion()) slide.style.setProperty("--d", String(Math.min(1, distance)));
    });
    setActive(closest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let queued = false;
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        measure();
      });
    };
    measure();
    track.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      track.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [measure]);

  const go = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[Math.max(0, Math.min(kitchens.length - 1, index))] as HTMLElement | undefined;
    if (!track || !slide) return;
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
      behavior: prefersLessMotion() ? "auto" : "smooth",
    });
  };

  const arrow =
    "flex size-12 cursor-pointer items-center justify-center rounded-full border border-ink/25 text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink";

  return (
    <div>
      <ul
        ref={trackRef}
        aria-label={label}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(active + 1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(active - 1);
          }
        }}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[9vw] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:gap-8 lg:px-[19vw] [&::-webkit-scrollbar]:hidden"
      >
        {kitchens.map((kitchen, index) => (
          <li
            key={kitchen.href}
            className="w-[82vw] shrink-0 snap-center lg:w-[62vw]"
            aria-current={index === active ? "true" : undefined}
          >
            <LocaleLink href={kitchen.href} className="group block" tabIndex={index === active ? 0 : -1}>
              <span
                className="photo-mood relative block aspect-[4/3] origin-center overflow-hidden bg-karte transition-[transform,opacity,filter] duration-150 ease-out lg:aspect-[16/9]"
                style={{
                  transform: "scale(calc(1 - var(--d, 0) * 0.14))",
                  opacity: "calc(1 - var(--d, 0) * 0.45)",
                  filter: "blur(calc(var(--d, 0) * 3px))",
                }}
              >
                <CmsImage
                  src={kitchen.image}
                  srcSet={kitchen.srcSet}
                  alt={kitchen.title}
                  fill
                  loading={index < 2 ? undefined : "lazy"}
                  sizes="(min-width: 1024px) 62vw, 82vw"
                  className="object-cover"
                />
              </span>
              <span
                className="mt-5 block transition-opacity duration-300"
                style={{ opacity: "calc(1 - var(--d, 0))" }}
              >
                <span className="block font-serif text-[24px] leading-[1.2] text-ink lg:text-[30px]">{kitchen.title}</span>
                {kitchen.place ? <span className="mt-1 block font-sans text-[14px] text-muted">{kitchen.place}</span> : null}
              </span>
            </LocaleLink>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-center gap-6">
        <button type="button" className={arrow} onClick={() => go(active - 1)} disabled={active === 0} aria-label={previous}>
          <Chevron left />
        </button>
        <p className="min-w-[5.5rem] text-center font-sans text-[15px] text-muted tabular-nums" aria-live="polite">
          {active + 1} / {kitchens.length}
        </p>
        <button
          type="button"
          className={arrow}
          onClick={() => go(active + 1)}
          disabled={active === kitchens.length - 1}
          aria-label={next}
        >
          <Chevron />
        </button>
      </div>
    </div>
  );
}

function Chevron({ left }: { left?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d={left ? "M14.5 5.5L8 12l6.5 6.5" : "M9.5 5.5L16 12l-6.5 6.5"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
