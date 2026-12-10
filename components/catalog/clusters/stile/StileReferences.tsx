"use client";

import { useEffect, useId, useRef, useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";
import css from "./stile.module.css";

export type StileKitchen = {
  href: string;
  title: string;
  place?: string;
  image: string;
  srcSet?: string;
  /** The styles (by page address) this kitchen is built in. */
  styles: string[];
};

/**
 * The reference kitchens built in the seven styles, as a list of large names. Quiet buttons above
 * filter it by style. With a mouse a photo of the kitchen floats beside the pointer (eased, so it
 * trails a little); on phones each row shows a small photo instead.
 */
export default function StileReferences({
  title,
  kitchens,
  styles,
  all,
  more,
}: {
  title: string;
  kitchens: StileKitchen[];
  styles: { href: string; title: string }[];
  /** Label of the button that shows every kitchen again. */
  all: string;
  more: { href: string; label: string };
}) {
  const headingId = useId();
  const area = useRef<HTMLDivElement>(null);
  const floater = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("");
  const [hovered, setHovered] = useState(-1);
  const [fading, setFading] = useState(false);
  const target = useRef({ x: 0, y: 0 });

  const shown = kitchens.filter((kitchen) => !filter || kitchen.styles.includes(filter)).slice(0, 12);
  const usedStyles = styles.filter((style) => kitchens.some((kitchen) => kitchen.styles.includes(style.href)));
  const styleName = (href: string) => styles.find((style) => style.href === href)?.title ?? "";

  // The floating photo follows the pointer with a little delay.
  useEffect(() => {
    const el = floater.current;
    const box = area.current;
    if (!el || !box || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let y = 0;
    let frame = 0;
    const step = () => {
      x += (target.current.x - x) * (still ? 1 : 0.16);
      y += (target.current.y - y) * (still ? 1 : 0.16);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = requestAnimationFrame(step);
    };
    const move = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      target.current = { x: event.clientX - rect.left + 28, y: event.clientY - rect.top - 120 };
    };
    box.addEventListener("pointermove", move);
    frame = requestAnimationFrame(step);
    return () => {
      box.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  function pick(value: string) {
    if (value === filter) return;
    setFading(true);
    window.setTimeout(() => {
      setFilter(value);
      setFading(false);
    }, 180);
  }

  if (kitchens.length === 0) return null;

  return (
    <section className="px-5 py-16 sm:px-8 lg:px-gutter lg:py-28" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id={headingId} className="t-section text-ink">
          {title}
        </h2>
        <LocaleLink href={more.href} className="btn-quiet">
          {more.label}
        </LocaleLink>
      </div>

      <ul className="mt-8 flex flex-wrap gap-2">
        {[{ href: "", title: all }, ...usedStyles].map((style) => (
          <li key={style.href || "all"}>
            <button
              type="button"
              aria-pressed={filter === style.href}
              onClick={() => pick(style.href)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 font-sans text-[15px] transition-colors",
                filter === style.href ? "border-ink bg-ink text-paper" : "border-ink/25 text-ink hover:border-ink",
              )}
            >
              {style.title}
            </button>
          </li>
        ))}
      </ul>

      <div ref={area} className="relative mt-8" onPointerLeave={() => setHovered(-1)}>
        <ul className={cn("border-t border-line transition-opacity duration-200 motion-reduce:transition-none", fading && "opacity-0")}>
          {shown.map((kitchen, index) => (
            <li key={kitchen.href} className="border-b border-line">
              <LocaleLink
                href={kitchen.href}
                onPointerEnter={() => setHovered(index)}
                className={cn(
                  "group grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 py-4 transition-opacity duration-300 sm:grid-cols-[5.5rem_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-x-10 lg:py-6",
                  hovered >= 0 && hovered !== index && "lg:opacity-45",
                )}
              >
                <span className="relative aspect-[4/3] overflow-hidden bg-karte lg:hidden">
                  <CmsImage src={kitchen.image} srcSet={kitchen.srcSet} alt="" fill sizes="6rem" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-[22px] leading-tight text-ink sm:text-[26px] lg:text-[clamp(28px,2.6vw,40px)]">{kitchen.title}</span>
                  <span className="mt-1 block font-sans text-[14px] text-muted lg:hidden">
                    {[kitchen.styles.map(styleName).join(", "), kitchen.place].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="hidden font-sans text-[15px] text-muted lg:block lg:text-right">
                  {kitchen.styles.map(styleName).join(", ")}
                  {kitchen.place ? <span className="block text-ink/70">{kitchen.place}</span> : null}
                </span>
              </LocaleLink>
            </li>
          ))}
        </ul>

        {/* The photo beside the pointer (mouse only). */}
        <div ref={floater} className={cn(css.floater, "pointer-events-none absolute top-0 left-0 z-10 hidden lg:block")} data-on={hovered >= 0 ? "" : undefined} aria-hidden>
          {shown.map((kitchen, index) => (
            <div key={kitchen.href} className={cn(css.floaterLayer, "photo-mood absolute inset-0 overflow-hidden bg-nacht")} data-on={index === hovered ? "" : undefined}>
              <CmsImage src={kitchen.image} srcSet={kitchen.srcSet} alt="" fill sizes="22rem" loading="lazy" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
