"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";
import css from "./stile.module.css";

export type StileHeroStyle = {
  href: string;
  title: string;
  photo: string;
  alt: string;
  /** The reference the photo shows, if it is one. */
  kitchen?: { href: string; title: string };
};

/**
 * The photo under the title of the Küchenstile page. It stands framed at first and opens to the
 * full page width while the page scrolls (clip-path only, so nothing in the layout moves). On it
 * the sub-menu: the seven styles as the quiet buttons of /geraete. Pointing at a button lays that
 * style's photo over the first one; a click opens the style's page.
 */
export default function StileHero({ styles, kitchenLabel }: { styles: StileHeroStyle[]; kitchenLabel: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--open", "1");
      return;
    }
    let queued = false;
    const update = () => {
      queued = false;
      const top = el.getBoundingClientRect().top;
      // Framed while the photo sits low on the screen, fully open once its top reaches the header.
      const open = Math.min(1, Math.max(0, 1 - (top - 90) / (window.innerHeight * 0.45)));
      el.style.setProperty("--open", open.toFixed(3));
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const shown = styles[active] ?? styles[0];
  if (!shown) return null;

  return (
    <div ref={frame} className={css.heroFrame} style={{ "--open": "0" } as CSSProperties}>
      <div className={cn(css.heroClip, css.heroHeight, "photo-mood relative overflow-hidden bg-nacht")}>
        {styles.map((style, index) =>
          index === 0 || warm ? (
            <div
              key={style.href}
              data-on={index === active ? "" : undefined}
              aria-hidden={index !== active}
              className={cn(css.heroLayer, index === 0 && css.heroBase, "absolute inset-0")}
            >
              <CmsImage
                src={style.photo}
                alt={index === active ? style.alt : ""}
                fill
                priority={index === 0}
                sizes="100vw"
                className={cn(css.heroImg, "object-cover")}
              />
            </div>
          ) : null,
        )}
        <span className={css.heroShade} aria-hidden />

        {/* The sub-menu: the styles as the quiet buttons of /geraete. */}
        <nav className={cn(css.heroMenu, "absolute inset-x-0 bottom-0 z-[2] pb-6 lg:pb-9")} aria-label={styles.map((s) => s.title).join(", ")}>
          {/* Phones: one row to swipe through; wide screens: the buttons wrap. */}
          <ul
            className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
            onPointerEnter={() => setWarm(true)} onPointerLeave={() => setActive(0)}>
            {styles.map((style, index) => (
              <li key={style.href} className="shrink-0">
                <LocaleLink
                  href={style.href}
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => {
                    setWarm(true);
                    setActive(index);
                  }}
                  className={cn(
                    "inline-flex items-center rounded-full border px-4 py-1.5 font-sans text-[15px] text-paper backdrop-blur-sm transition-colors",
                    index === active ? "border-paper bg-paper/90 !text-ink" : "border-paper/60 bg-ink/25 hover:bg-paper hover:!text-ink",
                  )}
                >
                  {style.title}
                </LocaleLink>
              </li>
            ))}
          </ul>
          {shown.kitchen ? (
            <p className="mt-4 font-sans text-[14px] text-paper/80">
              <LocaleLink href={shown.kitchen.href} className="text-paper underline decoration-messing underline-offset-4">
                {kitchenLabel}: {shown.kitchen.title}
              </LocaleLink>
            </p>
          ) : null}
        </nav>
      </div>
    </div>
  );
}
