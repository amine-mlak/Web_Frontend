"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import { TERMIN_HREF } from "@/lib/cta";
import type { Locale } from "@/lib/i18n";
import type { ArchiveFilter, ArchiveGroup, ArchiveHouse } from "@/lib/project-archive";
import { cn } from "@/lib/utils";

// Wording from BEER's page design "BEER Referenzen".
const COPY = {
  de: {
    all: "Alle Referenzen",
    showAll: "Alle Referenzen anzeigen",
    choose: "Referenzen auswählen",
    one: "Referenz",
    many: "Referenzen",
    design: "Küchendesign:",
    seeing: (shown: number, total: number) => `Sie sehen ${shown} von ${total} Referenzen`,
    more: "Weitere Referenzen anzeigen",
    nextEyebrow: "Der nächste Schritt",
    nextTitle: "Und wie sieht Ihre Küche aus?",
    nextText: "Erzählen Sie uns von Ihrem Raum und Ihren Ideen – in unserem Showroom oder kurz am Telefon.",
    nextLink: "Beratungstermin vereinbaren",
  },
  en: {
    all: "All references",
    showAll: "Show all references",
    choose: "Choose references",
    one: "reference",
    many: "references",
    design: "Kitchen design:",
    seeing: (shown: number, total: number) => `You see ${shown} of ${total} references`,
    more: "Show more references",
    nextEyebrow: "The next step",
    nextTitle: "And what does your kitchen look like?",
    nextText: "Tell us about your room and your ideas – in our showroom or briefly on the phone.",
    nextLink: "Book a consultation",
  },
} as const;

/** Two rows of four at first, three more rows with each "show more". */
const FIRST = 8;
const STEP = 12;

const SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";
const EYEBROW = "font-sans text-[11px] uppercase tracking-[3px] text-bronze";

// The choice lives in the address (/projekte?kollektion=pro), so it can be linked to and survives
// going to a kitchen and back. How far the list is open is kept for the tab, per choice.
const KEY = "beer-referenzen-liste";
const listeners = new Set<() => void>();
let saved: string | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/** "<search>|<limit>": the limit counts only for the choice it was saved with. */
function read() {
  if (saved === null) {
    try {
      saved = window.sessionStorage.getItem(KEY) ?? "";
    } catch {
      saved = "";
    }
  }
  const search = window.location.search;
  const at = saved.lastIndexOf("|");
  const limit = at >= 0 && saved.slice(0, at) === search ? saved.slice(at + 1) : "";
  return `${search}|${limit}`;
}

function saveLimit(limit: number) {
  saved = `${window.location.search}|${limit}`;
  try {
    window.sessionStorage.setItem(KEY, saved);
  } catch {
    // Storage is blocked: the list still stays open until the tab reloads.
  }
  notify();
}

/** Tells the list when a link changes the address without a page load (menu, start page). */
function AddressWatch() {
  const params = useSearchParams();
  useEffect(notify, [params]);
  return null;
}

/** The colour of a Küchenfarbe choice, read from its name. */
function swatch(filter: ArchiveFilter) {
  if (filter.hex) return filter.hex;
  const name = `${filter.slug} ${filter.label}`.toLowerCase();
  if (/wei(ss|ß)|white/.test(name)) return "#f4f2ec";
  if (/schwarz|black/.test(name)) return "#1d1d1b";
  if (/grau|grey|gray/.test(name)) return "#8f8d88";
  if (/blau|blue/.test(name)) return "#40566e";
  if (/salbei|gr(ü|ue)n|sage|green/.test(name)) return "#8d9a80";
  if (/holz|eiche|wood|oak/.test(name)) return "#b98d57";
  return "#cfc8bb";
}

/** A small plan of the kitchen form, drawn in the line colour of the page. */
function FormIcon({ slug }: { slug: string }) {
  const shape =
    slug === "l-form" ? (
      <path d="M4 6h36v8H12v20H4z" />
    ) : slug === "u-form" ? (
      <path d="M4 6h36v28h-8V14H12v20H4z" />
    ) : slug === "zeile" ? (
      <rect x="2" y="16" width="40" height="8" />
    ) : slug === "essinsel" ? (
      <>
        <rect x="2" y="6" width="28" height="8" />
        <rect x="6" y="22" width="20" height="10" />
        <circle cx="36" cy="27" r="5" />
      </>
    ) : (
      <>
        <rect x="2" y="6" width="40" height="8" />
        <rect x="10" y="22" width="24" height="10" />
      </>
    );
  return (
    <svg viewBox="0 0 44 40" aria-hidden="true" className="h-10 w-11 fill-none stroke-bronze" strokeWidth="1.4">
      {shape}
    </svg>
  );
}

export default function ProjectArchive({
  houses,
  groups,
  locale,
}: {
  houses: ArchiveHouse[];
  groups: ArchiveGroup[];
  locale: Locale;
}) {
  const copy = COPY[locale === "en" ? "en" : "de"];
  // On the server and while the page wakes up nothing is chosen: all references, the first rows.
  const state = useSyncExternalStore(subscribe, read, () => "|");
  const cut = state.lastIndexOf("|");
  const params = new URLSearchParams(state.slice(0, cut));
  const limit = Math.max(FIRST, Number(state.slice(cut + 1)) || FIRST);

  // One choice at a time: the first question named in the address with a value it knows.
  let active: { group: ArchiveGroup; filter: ArchiveFilter } | undefined;
  for (const group of groups) {
    const filter = group.filters.find((item) => item.slug === params.get(group.param));
    if (filter) {
      active = { group, filter };
      break;
    }
  }
  const tag = active ? `${active.group.param}:${active.filter.slug}` : "";
  // Which question's list is open: the one the visitor opened, else the one the address chose.
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const openParam = picked === undefined ? (active?.group.param ?? null) : picked;
  const openGroup = groups.find((group) => group.param === openParam);

  const matches = houses.filter((house) => !tag || house.tags.includes(tag));
  const place = new Map(matches.map((house, index) => [house.href, index]));
  const shown = Math.min(limit, matches.length);

  // The address changes in place (no new history entry), so "back" still leaves the page.
  const choose = (param: string, slug: string) => {
    const next = new URLSearchParams(window.location.search);
    for (const group of groups) next.delete(group.param);
    if (param) next.set(param, slug);
    const query = next.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
    notify();
  };
  const showAll = () => {
    setPicked(null);
    choose("", "");
  };

  // "Show more" can disappear once everything is open, so keyboard focus moves on to the first
  // kitchen it added instead of falling back to the top of the page.
  const list = useRef<HTMLUListElement>(null);
  const focusAt = useRef<number | null>(null);
  const showMore = () => {
    focusAt.current = limit;
    saveLimit(limit + STEP);
  };
  useEffect(() => {
    if (focusAt.current === null) return;
    const links = list.current?.querySelectorAll<HTMLAnchorElement>("li:not([hidden]) > a");
    links?.[focusAt.current]?.focus({ preventScroll: true });
    focusAt.current = null;
  }, [limit]);

  // One entry of the chooser row: bronze with a line under it when it is the open or chosen one.
  const tab = (on: boolean) =>
    cn(
      "-mb-px inline-flex items-center border-b-2 py-3 font-sans sm:py-5 text-[16px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      on ? "border-bronze text-gold" : "border-transparent text-ink hover:text-gold",
    );
  const choice = (pressed: boolean) =>
    cn(
      "h-full w-full rounded-2xl border p-3.5 text-left shadow-[0_1px_3px_rgba(29,29,27,0.06)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      pressed ? "border-bronze bg-gold-soft" : "border-line bg-white hover:border-bronze/60",
    );
  const countLine = (value: number) => (
    <span className="mt-0.5 block font-sans text-[13px] font-light text-muted tabular-nums">
      {value} {value === 1 ? copy.one : copy.many}
    </span>
  );

  return (
    <section id="auswahl" className="scroll-mt-20 bg-paper px-5 pb-20 sm:px-8 lg:px-gutter lg:pb-28" aria-labelledby="referenzen-liste">
      <Suspense fallback={null}>
        <AddressWatch />
      </Suspense>

      {/* The chooser, directly under the page heading: one row with "Alle Referenzen" and the four
          questions; a question opens its choices in a panel under the row. */}
      <div role="group" aria-label={copy.choose}>
        <ul className="flex flex-wrap items-center gap-x-8 border-y border-line sm:gap-x-10">
          <li>
            <button type="button" aria-pressed={!active && !openGroup} onClick={showAll} className={tab(!active && !openGroup)}>
              {copy.all}
              <span className="ml-2 text-[13px] text-muted tabular-nums">{houses.length}</span>
            </button>
          </li>
          {groups.map((group) => {
            const expanded = openParam === group.param;
            return (
              <li key={group.param}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls="auswahl-liste"
                  onClick={() => setPicked(expanded ? null : group.param)}
                  className={tab(expanded || (!openGroup && active?.group.param === group.param))}
                >
                  {group.label}
                  <svg viewBox="0 0 10 6" aria-hidden="true" className={cn("ml-2.5 h-[5px] w-[8px] transition-transform", expanded && "rotate-180")}>
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>

        <div id="auswahl-liste" hidden={!openGroup} className="rounded-b-2xl bg-karte px-5 pt-7 pb-8 sm:px-7">
          {openGroup ? (
            <>
              <p className="font-sans text-[15px] font-light text-muted">{openGroup.question}</p>
              <ul
                className={cn(
                  "mt-5 grid gap-4",
                  openGroup.param === "kollektion"
                    ? "sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,19rem))]"
                    : openGroup.param === "farbe"
                      ? "sm:grid-cols-2 lg:grid-cols-5"
                      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(5,minmax(0,13.25rem))]",
                )}
              >
                {openGroup.filters.map((filter) => {
                  const pressed = active?.group.param === openGroup.param && active.filter.slug === filter.slug;
                  return (
                    <li key={filter.slug}>
                      <button
                        type="button"
                        aria-pressed={pressed}
                        onClick={() => (pressed ? choose("", "") : choose(openGroup.param, filter.slug))}
                        className={cn(choice(pressed), openGroup.param === "farbe" && "flex items-center gap-4")}
                      >
                        {openGroup.param === "stil" && filter.image ? (
                          <Frame src={filter.image} srcSet={filter.srcSet} alt="" className="mb-3 aspect-[4/3] rounded-lg" sizes="220px" />
                        ) : null}
                        {openGroup.param === "form" ? (
                          <span className="mb-4 block pt-1.5">
                            <FormIcon slug={filter.slug} />
                          </span>
                        ) : null}
                        {openGroup.param === "farbe" ? (
                          <span aria-hidden="true" className="block h-12 w-12 shrink-0 rounded-full border border-line" style={{ backgroundColor: swatch(filter) }} />
                        ) : null}
                        {openGroup.param === "kollektion" ? (
                          <span className="block">
                            <span className="block font-serif text-[32px] leading-[1.1] text-bronze">{filter.label}</span>
                            <span className="mt-1.5 block font-sans text-[15px] font-medium text-ink">{filter.line}</span>
                            <span className="mt-2 block font-sans text-[14px] leading-[1.6] font-light text-muted">{filter.text}</span>
                            <span className="mt-2 block">{countLine(filter.count)}</span>
                          </span>
                        ) : (
                          <span className="block">
                            <span className="block font-sans text-[15px] leading-[1.3] font-medium text-ink">{filter.label}</span>
                            {countLine(filter.count)}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-baseline gap-x-4 gap-y-2 lg:mt-14">
        <h2 id="referenzen-liste" className="font-serif text-[30px] leading-[1.2] font-medium text-ink lg:text-[34px]">
          {active ? active.filter.heading : copy.all}
        </h2>
        <p className="font-sans text-[15px] font-light text-muted tabular-nums" aria-live="polite">
          {matches.length} {matches.length === 1 ? copy.one : copy.many}
        </p>
        {active ? (
          <button type="button" onClick={showAll} className="ml-auto border-b border-bronze pb-[3px] font-sans text-[15px] text-gold hover:text-bronze">
            {copy.showAll}
          </button>
        ) : null}
      </div>

      {/* Every reference stays in the page as a link; the ones not shown yet are only hidden. */}
      <ul ref={list} className="mt-9 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {houses.map((house) => {
          const at = place.get(house.href);
          const visible = at !== undefined && at < limit;
          return (
            <li key={house.href} hidden={!visible}>
              <LocaleLink href={house.href} className="group block">
                <span className="relative block">
                  <Frame src={house.image} srcSet={house.srcSet} alt={house.title} className="aspect-[4/3]" sizes={SIZES} />
                  {house.pill ? (
                    <span className="absolute top-3.5 left-3.5 z-[2] rounded-full bg-white/95 px-3.5 py-1.5 font-sans text-[10.5px] font-medium tracking-[2px] text-ink uppercase">
                      {house.pill}
                    </span>
                  ) : null}
                </span>
                {house.kicker ? <span className={cn(EYEBROW, "mt-5 block")}>{house.kicker}</span> : null}
                <h3 className={cn("font-serif text-[22px] leading-[1.25] font-medium text-ink underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-ink/40", house.kicker ? "mt-1.5" : "mt-5")}>
                  {house.title}
                </h3>
                {house.facts ? <span className="mt-2 block font-sans text-[14px] leading-[1.6] font-light text-ink/85">{house.facts}</span> : null}
                {house.designer ? (
                  <span className="mt-1.5 block font-sans text-[13px] font-light text-muted">
                    {copy.design} {house.designer}
                  </span>
                ) : null}
              </LocaleLink>
            </li>
          );
        })}
        {/* The next step, as the card after the kitchens on show. */}
        <li className="flex min-h-[22rem] flex-col justify-center bg-gold-soft px-8 py-10">
          <p className={EYEBROW}>{copy.nextEyebrow}</p>
          <p className="mt-4 font-serif text-[26px] leading-[1.25] font-medium text-ink">{copy.nextTitle}</p>
          <p className="mt-3 font-sans text-[15px] leading-[1.7] font-light text-muted">{copy.nextText}</p>
          <p className="mt-6">
            <LocaleLink href={TERMIN_HREF} className="border-b border-bronze pb-[3px] font-sans text-[15px] !text-gold hover:!text-bronze">
              {copy.nextLink}
            </LocaleLink>
          </p>
        </li>
      </ul>

      <div className="mt-16 flex flex-col items-center gap-6 lg:mt-20">
        <p className="font-sans text-[15px] font-light text-muted tabular-nums">{copy.seeing(shown, matches.length)}</p>
        {shown < matches.length ? (
          <button
            type="button"
            onClick={showMore}
            className="border border-ink px-8 py-4 font-sans text-[13px] font-medium tracking-[2.5px] text-ink uppercase transition-colors hover:bg-ink hover:text-paper"
          >
            {copy.more}
          </button>
        ) : null}
      </div>
    </section>
  );
}
