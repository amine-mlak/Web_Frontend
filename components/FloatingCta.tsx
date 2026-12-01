"use client";

import { useEffect, useState } from "react";
import LocaleLink from "@/components/LocaleLink";
import { useLocale } from "@/components/LocaleProvider";
import { MAIN_ACTIONS, TERMIN_HREF } from "@/lib/cta";
import { cn } from "@/lib/utils";

const LABEL = { de: "Beratung anfragen", en: "Request a consultation" } as const;
/** Pages that are the booking or the planner themselves: no button that leads to them. */
const HIDDEN_ON = ["/kontakt", "/beratung"];

/**
 * The round "Beratung anfragen" button of BEER's draft, on every page: it appears once the opening
 * photo is scrolled away (else after the first scroll), turns light over the dark footer and leaves
 * at the legal line.
 */
export default function FloatingCta() {
  const locale = useLocale();
  const [visible, setVisible] = useState(false);
  const [atFooter, setAtFooter] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const path = window.location.pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/$/, "") || "/";
      const footer = document.querySelector("[data-site-footer]");
      const legal = document.querySelector("[data-site-legal]");
      const overFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false;
      const overLegal = legal ? legal.getBoundingClientRect().top < window.innerHeight - 20 : false;
      setAtFooter(overFooter);
      // On a page with a large opening photo (data-site-hero), the button comes once that photo and its
      // own "Beratung" button have scrolled away; elsewhere after the first scroll.
      const hero = document.querySelector("[data-site-hero]");
      const pastHero = hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > 400;
      setVisible(pastHero && !overLegal && !HIDDEN_ON.includes(path));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <LocaleLink
      href={TERMIN_HREF}
      aria-label={LABEL[locale]}
      tabIndex={visible ? undefined : -1}
      data-umami-event={MAIN_ACTIONS.termin.event}
      data-umami-event-placement="floating"
      className={cn(
        "fixed right-[18px] bottom-[18px] z-40 inline-flex size-[50px] items-center justify-center gap-2.5 rounded-full border font-sans text-[14px] whitespace-nowrap shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-[opacity,transform,background-color,color] duration-300 md:right-6 md:bottom-6 md:size-auto md:py-[13px] md:pr-[22px] md:pl-[15px] lg:right-[30px] lg:bottom-[30px] lg:text-[15px]",
        atFooter ? "border-ink/25 bg-karte !text-ink hover:bg-white" : "border-paper/20 bg-ink !text-paper hover:bg-black",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-5" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="15" rx="3" />
        <path d="M3.5 9.75H20.5" />
        <path d="M8 3.5V6.5M16 3.5V6.5" strokeLinecap="round" />
        <path d="M8.25 13.25L10.6 15.6L15.5 11" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only md:not-sr-only">{LABEL[locale]}</span>
    </LocaleLink>
  );
}
