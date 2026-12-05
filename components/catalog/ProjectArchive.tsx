"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { useSearchParams } from "next/navigation";
import CmsImage from "@/components/CmsImage";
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
    close: "Schließen",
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
    close: "Close",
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

/** One motion for the whole chooser: opacity and transform only, never a height. */
const MOTION = { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" } as const;
const FADE = "transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
/** Options per row of a panel: phones, from 640 px, from 1024 px. Every panel uses the same grid. */
const COLS = { s: 2, m: 3, l: 6 } as const;

function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
function FormIcon({ slug, className = "h-9 w-10 sm:h-11 sm:w-12" }: { slug: string; className?: string }) {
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
    <svg viewBox="0 0 44 40" aria-hidden="true" className={cn("fill-none stroke-bronze", className)} strokeWidth="1.3">
      {shape}
    </svg>
  );
}

export default function ProjectArchive({
  houses,
  groups,
  locale,
  chooser = "a",
}: {
  houses: ArchiveHouse[];
  groups: ArchiveGroup[];
  locale: Locale;
  /**
   * The chooser's look on phones. "a": a row of pills, the choices open under it (in use on
   * /projekte). "b": one bar that opens a sheet from the bottom of the screen (preview under
   * /beispiel/referenzen-auswahl). From 640 px both are the same.
   */
  chooser?: "a" | "b";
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
  // A link can also open a question without choosing in it: /projekte?auswahl=kollektion.
  const asked = groups.find((group) => group.param === params.get("auswahl"))?.param;
  const openParam = picked === undefined ? (asked ?? active?.group.param ?? null) : picked;
  const openGroup = groups.find((group) => group.param === openParam);

  const matches = houses.filter((house) => !tag || house.tags.includes(tag));
  const place = new Map(matches.map((house, index) => [house.href, index]));
  const shown = Math.min(limit, matches.length);

  // The address changes in place (no new history entry), so "back" still leaves the page.
  const choose = (param: string, slug: string) => {
    const next = new URLSearchParams(window.location.search);
    for (const group of groups) next.delete(group.param);
    next.delete("auswahl");
    if (param) next.set(param, slug);
    const query = next.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
    notify();
  };
  // The chooser's parts: the panel, and everything under it (heading, kitchens, "show more").
  const panel = useRef<HTMLDivElement>(null);
  const below = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // Motion only answers a click or a key, never the page waking up with a choice in its address.
  const byVisitor = useRef(false);
  const panelHeight = useRef(0);
  const lastOpen = useRef(openParam);
  const rowRef = useRef<HTMLUListElement>(null);
  const lastTag = useRef(tag);

  const openPanel = (param: string | null) => {
    byVisitor.current = true;
    panelHeight.current = openParam ? (panel.current?.offsetHeight ?? 0) : 0;
    setPicked(param);
  };
  const pick = (param: string, slug: string) => {
    byVisitor.current = true;
    choose(param, slug);
  };
  const showAll = () => {
    openPanel(null);
    choose("", "");
  };
  // Escape closes the panel and hands focus back to the question it belongs to.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !openParam) return;
    event.preventDefault();
    const tab = document.getElementById(`auswahl-frage-${openParam}`);
    openPanel(null);
    tab?.focus({ preventScroll: true });
  };

  // The panel is a block in the page. Opening, closing and (on phones, where each panel is only
  // as tall as its choices) switching changes the layout once; what stands under the panel then
  // glides to its new place and the choices fade in. Transform and opacity only, never a height.
  useLayoutEffect(() => {
    if (lastOpen.current === openParam) return;
    lastOpen.current = openParam;
    const before = panelHeight.current;
    const after = openParam ? (panel.current?.offsetHeight ?? 0) : 0;
    panelHeight.current = after;
    if (!byVisitor.current || calm()) return;
    if (after !== before) {
      below.current?.animate([{ transform: `translateY(${before - after}px)` }, { transform: "translateY(0)" }], MOTION);
    }
    if (openParam) {
      const target = before ? panel.current?.querySelector("[data-on]") : panel.current;
      target?.animate([{ opacity: 0 }, { opacity: 1 }], MOTION);
      // On phones the row scrolls sideways: the opened question comes into view, the page stays put.
      const row = rowRef.current;
      const tab = document.getElementById(`auswahl-frage-${openParam}`);
      if (row && tab && row.scrollWidth > row.clientWidth) {
        const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
        row.scrollTo({ left, behavior: calm() ? "auto" : "smooth" });
      }
    }
  }, [openParam]);
  // A choice changes the kitchens in place: the cards stay, the list comes back softly.
  useLayoutEffect(() => {
    if (lastTag.current === tag) return;
    lastTag.current = tag;
    if (!byVisitor.current || calm()) return;
    list.current?.animate([{ opacity: 0.25 }, { opacity: 1 }], MOTION);
  }, [tag]);
  useEffect(() => {
    byVisitor.current = false;
  });

  // "Show more" can disappear once everything is open, so keyboard focus moves on to the first
  // kitchen it added instead of falling back to the top of the page.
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

  // Every panel has the same rows, taken from the question with the most choices.
  const most = Math.max(1, ...groups.map((group) => group.filters.length));
  const rows = {
    "--rows-s": Math.ceil(most / COLS.s),
    "--rows-m": Math.ceil(most / COLS.m),
    "--rows-l": Math.ceil(most / COLS.l),
  } as CSSProperties;

  // One entry of the chooser row. Phones: a quiet pill in a row that scrolls sideways. From
  // 640 px: a tab of fixed height with a bronze line exactly under it when open or chosen.
  const tab = (on: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-sans text-[15px] leading-none whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      "sm:-mb-px sm:h-16 sm:gap-2.5 sm:rounded-none sm:border-0 sm:border-b-2 sm:bg-transparent sm:px-0 sm:text-[16px]",
      on ? "border-bronze bg-gold-soft text-ink sm:border-bronze sm:text-gold" : "border-line text-ink sm:border-transparent sm:hover:text-gold",
    );
  // One choice in a panel. Phones: a compact line (small picture, name, count). From 640 px: a
  // card with the picture on top; where a question has few choices, the picture stands beside the text.
  const choice = (pressed: boolean, wide: boolean) =>
    cn(
      "flex aspect-square w-full flex-col rounded-xl border p-2 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      "sm:aspect-auto sm:h-full sm:p-2.5",
      wide && "lg:flex-row lg:items-center lg:gap-7 lg:p-3",
      pressed ? "border-bronze bg-gold-soft" : "border-line bg-white hover:border-bronze/60",
    );
  const TILE = "relative block min-h-0 w-full flex-1 overflow-hidden rounded-lg sm:h-24 sm:flex-none";

  // Variant B on phones: one bar, and a sheet that comes up from the bottom of the screen with
  // the four questions. A choice closes it. The sheet stays in the page and only moves
  // (transform) and fades (opacity); the page behind keeps its place.
  const variantB = chooser === "b";
  const [sheet, setSheet] = useState(false);
  const [sheetParam, setSheetParam] = useState<string | null>(null);
  const sheetGroup = groups.find((group) => group.param === sheetParam) ?? groups[0];
  const bar = useRef<HTMLButtonElement>(null);
  const sheetClose = useRef<HTMLButtonElement>(null);
  const sheetBody = useRef<HTMLDivElement>(null);
  // Focus moves into the sheet when it opens.
  useEffect(() => {
    if (sheet) sheetClose.current?.focus({ preventScroll: true });
  }, [sheet]);
  const openSheet = () => {
    setSheetParam(active?.group.param ?? groups[0]?.param ?? null);
    setSheet(true);
  };
  const closeSheet = () => {
    setSheet(false);
    bar.current?.focus({ preventScroll: true });
  };
  const pickInSheet = (param: string, slug: string) => {
    pick(param, slug);
    closeSheet();
  };
  const turnSheet = (param: string) => {
    setSheetParam(param);
    if (sheetBody.current) sheetBody.current.scrollTop = 0;
    if (!calm()) sheetBody.current?.animate([{ opacity: 0 }, { opacity: 1 }], MOTION);
  };
  const tileOf = (param: ArchiveGroup["param"], filter: ArchiveFilter, className: string) =>
    param === "farbe" ? (
      <span aria-hidden="true" className={cn(className, "border border-line")} style={{ backgroundColor: swatch(filter) }} />
    ) : param === "form" ? (
      <span className={cn(className, "flex items-center justify-center border border-line bg-paper")}>
        <FormIcon slug={filter.slug} className="h-10 w-11" />
      </span>
    ) : (
      <span className={cn(className, "bg-karte")}>
        {filter.image ? <CmsImage src={filter.image} srcSet={filter.srcSet} alt="" fill loading="lazy" sizes="180px" className="object-cover" /> : null}
      </span>
    );

  return (
    <section id="auswahl" className="scroll-mt-20 bg-paper px-5 pb-20 sm:px-8 lg:px-gutter lg:pb-28" aria-labelledby="referenzen-liste">
      <Suspense fallback={null}>
        <AddressWatch />
      </Suspense>

      {/* The chooser, directly under the page heading: one row with "Alle Referenzen" and the four
          questions. A question opens its choices in the panel under the row. */}
      <div role="group" aria-label={copy.choose} onKeyDown={onKeyDown} className="relative z-[1] bg-paper">
        <div className={cn("border-y border-line", variantB && "max-sm:hidden")}>
          <ul
            ref={rowRef}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:mx-0 sm:gap-x-8 sm:overflow-visible sm:p-0 lg:gap-x-10 [&::-webkit-scrollbar]:hidden"
          >
            <li className="shrink-0">
              <button type="button" aria-pressed={!active && !openGroup} onClick={showAll} className={tab(!active && !openGroup)}>
                <span>{copy.all}</span>
                <span className="text-[13px] text-muted tabular-nums">{houses.length}</span>
              </button>
            </li>
            {groups.map((group) => {
              const expanded = openParam === group.param;
              return (
                <li key={group.param} className="shrink-0">
                  <button
                    id={`auswahl-frage-${group.param}`}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls="auswahl-liste"
                    onClick={() => openPanel(expanded ? null : group.param)}
                    className={tab(expanded || (!openGroup && active?.group.param === group.param))}
                  >
                    <span>{group.label}</span>
                    <svg viewBox="0 0 10 6" aria-hidden="true" className={cn("h-[5px] w-[8px] shrink-0 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")}>
                      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div id="auswahl-liste" ref={panel} hidden={!openGroup} style={rows} className={cn("rounded-b-2xl bg-karte p-4 sm:p-7", variantB && "max-sm:hidden")}>
          {/* From 640 px all four sets of choices lie on top of each other in one box of one size and
              the open one shows. On phones only the open set is there, as tall as its choices. */}
          <div className="grid">
            {groups.map((group) => {
              const on = openParam === group.param;
              // Küchenform keeps its six places. The other questions share the full width between
              // their choices, so nothing is left empty beside them.
              const fill = group.param !== "form" && group.filters.length <= COLS.l;
              const wide = fill && group.filters.length <= 3;
              return (
                <div
                  key={group.param}
                  role="group"
                  aria-label={group.label}
                  aria-hidden={!on}
                  inert={!on}
                  data-on={on ? "" : undefined}
                  className={cn("col-start-1 row-start-1", FADE, on ? "opacity-100" : "pointer-events-none opacity-0 max-sm:hidden")}
                >
                  <p className="font-sans text-[14px] leading-5 font-light text-muted sm:h-6 sm:text-[15px] sm:leading-6">{group.question}</p>
                  <ul
                    style={fill ? ({ "--n": group.filters.length } as CSSProperties) : undefined}
                    className={cn(
                      "mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-3 sm:[grid-template-rows:repeat(var(--rows-m),12rem)] sm:gap-4",
                      fill
                        ? "lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:[grid-template-rows:calc(var(--rows-l)*12rem_+_(var(--rows-l)_-_1)*1rem)]"
                        : "lg:grid-cols-6 lg:[grid-template-rows:repeat(var(--rows-l),12rem)]",
                    )}
                  >
                    {group.filters.map((filter) => {
                      const pressed = active?.group.param === group.param && active.filter.slug === filter.slug;
                      const tile = cn(TILE, fill && (wide ? "lg:h-full lg:w-[46%] lg:flex-none" : "lg:h-auto lg:flex-1"));
                      return (
                        <li key={filter.slug} className="min-w-0">
                          <button
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => (pressed ? pick("", "") : pick(group.param, filter.slug))}
                            className={choice(pressed, wide)}
                          >
                            {group.param === "farbe" ? (
                              <span aria-hidden="true" className={cn(tile, "border border-line")} style={{ backgroundColor: swatch(filter) }} />
                            ) : group.param === "form" ? (
                              <span className={cn(tile, "flex items-center justify-center border border-line bg-paper")}>
                                <FormIcon slug={filter.slug} />
                              </span>
                            ) : (
                              <span className={cn(tile, "bg-karte")}>
                                {filter.image ? (
                                  <CmsImage src={filter.image} srcSet={filter.srcSet} alt="" fill loading="lazy" sizes="(max-width: 639px) 45vw, (max-width: 1023px) 220px, 640px" className="object-cover" />
                                ) : null}
                              </span>
                            )}
                            <span className={cn("mt-2 block min-w-0 shrink-0 sm:mt-2.5", wide && "lg:mt-0 lg:flex-1")}>
                              <span className="block min-w-0">
                                <span className={cn("block font-sans text-[14px] leading-[18px] font-medium text-ink sm:text-[15px] sm:leading-5", wide && "lg:font-serif lg:text-[32px] lg:leading-[1.1] lg:font-normal lg:text-bronze")}>{filter.label}</span>
                                {filter.line ? (
                                  <span className={cn("block font-sans text-[13px] leading-[18px] font-light text-muted", wide && "lg:mt-2 lg:text-[15px] lg:leading-5 lg:font-medium lg:text-ink")}>{filter.line}</span>
                                ) : null}
                              </span>
                              <span className={cn("block shrink-0 font-sans text-[13px] leading-[18px] font-light text-muted tabular-nums", wide && "lg:mt-2")}>
                                {filter.count} {filter.count === 1 ? copy.one : copy.many}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {variantB ? (
          <>
            <div className="border-y border-line sm:hidden">
              <button
                ref={bar}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={sheet}
                aria-controls="auswahl-blatt"
                onClick={openSheet}
                className="flex h-14 w-full items-center gap-3 text-left font-sans text-[15px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <svg viewBox="0 0 20 14" aria-hidden="true" className="h-3.5 w-5 shrink-0 fill-none stroke-bronze" strokeWidth="1.3">
                  <path d="M0 3h20M0 11h20" />
                  <circle cx="6.5" cy="3" r="2.3" className="fill-paper" />
                  <circle cx="13.5" cy="11" r="2.3" className="fill-paper" />
                </svg>
                <span className="shrink-0">{copy.choose}</span>
                <span className="ml-auto min-w-0 truncate text-gold">{active ? active.filter.label : copy.all}</span>
                <span className="shrink-0 text-[13px] text-muted tabular-nums">{matches.length}</span>
              </button>
            </div>
          </>
        ) : null}
      </div>

      {/* The sheet of variant B stands outside the chooser's own layer, so it lies over everything
          on the page (the pills on the photos, the header) while it is open. */}
      {variantB ? (
        <div id="auswahl-blatt" inert={!sheet} className={cn("fixed inset-0 z-[70] sm:hidden", sheet ? "visible" : "invisible [transition:visibility_0s_linear_240ms]")}>
          <div aria-hidden="true" onClick={closeSheet} className={cn("absolute inset-0 bg-nacht/45", FADE, sheet ? "opacity-100" : "opacity-0")} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.choose}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.stopPropagation();
              closeSheet();
            }}
            className={cn(
              "absolute inset-x-0 bottom-0 flex h-[76svh] flex-col rounded-t-2xl bg-paper shadow-[0_-12px_40px_rgba(29,29,27,0.18)] transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none",
              sheet ? "translate-y-0" : "translate-y-full",
            )}
          >
            <span aria-hidden="true" className="mx-auto mt-2.5 block h-1 w-10 shrink-0 rounded-full bg-line" />
            <div className="flex shrink-0 items-center justify-between pt-2 pr-3 pl-5">
              <p className={EYEBROW}>{copy.choose}</p>
              <button ref={sheetClose} type="button" aria-label={copy.close} onClick={closeSheet} className="flex h-11 w-11 items-center justify-center text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink">
                <svg viewBox="0 0 14 14" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.3">
                  <path d="M1 1l12 12M13 1L1 13" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              aria-pressed={!active}
              onClick={() => pickInSheet("", "")}
              className="mx-5 mt-1 flex h-12 shrink-0 items-center justify-between border-y border-line font-sans text-[15px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className={cn(!active && "text-gold")}>{copy.all}</span>
              <span className="text-[13px] text-muted tabular-nums">{houses.length}</span>
            </button>

            <ul className="mx-5 mt-2 flex shrink-0 justify-between border-b border-line">
              {groups.map((group) => {
                const on = sheetGroup?.param === group.param;
                return (
                  <li key={group.param}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => turnSheet(group.param)}
                      className={cn(
                        "-mb-px flex h-11 items-center border-b-2 font-sans text-[13.5px] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                        on ? "border-bronze text-gold" : "border-transparent text-ink",
                      )}
                    >
                      {group.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div ref={sheetBody} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-8">
              {sheetGroup ? (
                <>
                  <p className="font-sans text-[14px] leading-5 font-light text-muted">{sheetGroup.question}</p>
                  <ul className="mt-3.5 grid grid-cols-2 gap-3">
                    {sheetGroup.filters.map((filter) => {
                      const pressed = active?.group.param === sheetGroup.param && active.filter.slug === filter.slug;
                      return (
                        <li key={filter.slug} className="min-w-0">
                          <button
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => (pressed ? pickInSheet("", "") : pickInSheet(sheetGroup.param, filter.slug))}
                            className={cn(
                              "block h-full w-full rounded-xl border p-2 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                              pressed ? "border-bronze bg-gold-soft" : "border-line bg-white",
                            )}
                          >
                            {tileOf(sheetGroup.param, filter, "relative block aspect-[3/2] w-full overflow-hidden rounded-lg")}
                            <span className="mt-2 block font-sans text-[14px] leading-[18px] font-medium text-ink">{filter.label}</span>
                            {filter.line ? <span className="block font-sans text-[12.5px] leading-[17px] font-light text-muted">{filter.line}</span> : null}
                            <span className="block font-sans text-[12.5px] leading-[17px] font-light text-muted tabular-nums">
                              {filter.count} {filter.count === 1 ? copy.one : copy.many}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div ref={below}>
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

      {/* A chosen Kollektion says what it is, in BEER's words from the CMS. */}
      {active?.filter.intro ? (
        <div className="mt-5 max-w-[46rem]">
          {active.filter.line ? <p className="font-sans text-[15px] font-medium text-ink">{active.filter.line}</p> : null}
          <p className="mt-2 font-sans text-[16px] leading-[1.7] font-light text-muted">{active.filter.intro}</p>
        </div>
      ) : null}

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
      </div>
    </section>
  );
}
