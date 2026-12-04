"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import HouseCard from "@/components/catalog/HouseCard";
import type { Locale } from "@/lib/i18n";
import type { ArchiveGroup, ArchiveHouse } from "@/lib/project-archive";
import { cn } from "@/lib/utils";

const COPY = {
  de: {
    all: "Alle Referenzen",
    choose: "Referenzen auswählen",
    one: "Referenz",
    many: "Referenzen",
    more: "Mehr Referenzen zeigen",
    of: "von",
  },
  en: {
    all: "All references",
    choose: "Choose references",
    one: "reference",
    many: "references",
    more: "Show more references",
    of: "of",
  },
} as const;

/** Kitchens shown at first and added with each "show more": full rows of three and of two. */
const STEP = 18;

/** One even grid: every kitchen has the same upright photo, three in a row on wide screens. */
const SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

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
  const limit = Math.max(STEP, Number(state.slice(cut + 1)) || STEP);

  // One choice at a time: the first row named in the address with a value it knows.
  let active: { group: ArchiveGroup; slug: string; label: string } | undefined;
  for (const group of groups) {
    const filter = group.filters.find((item) => item.slug === params.get(group.param));
    if (filter) {
      active = { group, slug: filter.slug, label: filter.label };
      break;
    }
  }
  const tag = active ? `${active.group.param}:${active.slug}` : "";
  // Which question's list is open: the one the visitor opened, else the one the address chose.
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const openParam = picked === undefined ? (active?.group.param ?? null) : picked;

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

  const chip = (pressed: boolean) =>
    cn(
      "py-1.5 font-sans text-[16px] underline decoration-1 underline-offset-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
      pressed ? "text-ink decoration-gold" : "text-muted decoration-transparent hover:text-ink hover:decoration-line",
    );
  const count = (value: number) => <span className="ml-1.5 inline-block text-[12px] text-muted tabular-nums">{value}</span>;
  const title = active ? `${active.group.label}: ${active.label}` : copy.all;

  return (
    <section id="auswahl" className="scroll-mt-20 border-b border-line bg-paper px-5 pt-8 pb-16 sm:px-8 lg:px-gutter lg:pt-12 lg:pb-24" aria-labelledby="referenzen-liste">
      <Suspense fallback={null}>
        <AddressWatch />
      </Suspense>

      {/* The chooser, directly under the page heading, as in BEER's model: one row with
          "Alle Referenzen" and the four questions; a question opens the list of its values. */}
      <div className="border-y border-line" role="group" aria-label={copy.choose}>
        <ul className="flex flex-wrap items-center gap-x-9 gap-y-1 py-3 lg:gap-x-12 lg:py-4">
          <li>
            <button
              type="button"
              aria-pressed={!active}
              onClick={() => {
                setPicked(null);
                choose("", "");
              }}
              className={chip(!active)}
            >
              {copy.all}
              {count(houses.length)}
            </button>
          </li>
          {groups.map((group) => {
            const current = active?.group.param === group.param;
            const expanded = openParam === group.param;
            return (
              <li key={group.param}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`auswahl-${group.param}`}
                  onClick={() => setPicked(expanded ? null : group.param)}
                  className={cn(chip(current), !current && expanded && "text-ink")}
                >
                  {group.label}
                  <svg viewBox="0 0 10 6" aria-hidden="true" className={cn("ml-2 inline-block h-[6px] w-[10px] transition-transform", expanded && "rotate-180")}>
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
        {groups.map((group) => (
          <ul
            key={group.param}
            id={`auswahl-${group.param}`}
            aria-label={group.label}
            hidden={openParam !== group.param}
            className="flex flex-wrap gap-x-7 gap-y-1 border-t border-line py-3 lg:py-4"
          >
            {group.filters.map((filter) => {
              const pressed = active?.group.param === group.param && active.slug === filter.slug;
              return (
                <li key={filter.slug}>
                  <button
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => (pressed ? choose("", "") : choose(group.param, filter.slug))}
                    className={chip(pressed)}
                  >
                    {filter.label}
                    {count(filter.count)}
                  </button>
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 lg:mt-10">
        <h2 id="referenzen-liste" className="font-serif text-[22px] leading-[1.3] text-ink lg:text-[26px]">
          {title}
        </h2>
        <p className="font-sans text-[14px] text-muted tabular-nums" aria-live="polite">
          {matches.length} {matches.length === 1 ? copy.one : copy.many}
        </p>
      </div>

      {/* Every reference stays in the page as a link; the ones not shown yet are only hidden. */}
      <ul ref={list} className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
        {houses.map((house) => {
          const at = place.get(house.href);
          const visible = at !== undefined && at < limit;
          return (
            <li key={house.href} hidden={!visible}>
              <HouseCard
                house={house}
                frameClassName="aspect-[4/3] sm:aspect-[4/5]"
                sizes={SIZES}
                heading
                titleClassName="mt-5 underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-ink/40"
              />
            </li>
          );
        })}
      </ul>

      {shown < matches.length ? (
        <div className="mt-16 flex flex-col items-center gap-4 lg:mt-20">
          <p className="font-sans text-[13px] text-muted tabular-nums">
            {shown} {copy.of} {matches.length}
          </p>
          <button type="button" onClick={showMore} className="btn-quiet">
            {copy.more}
          </button>
        </div>
      ) : null}
    </section>
  );
}
