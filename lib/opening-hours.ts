import type { Locale } from "@/lib/i18n";
import type { OpeningHours } from "@/lib/site-settings";

/**
 * When BEER is there, for the showroom and the phone alike (Christian Beer, 5 Dec 2026): Monday to
 * Friday 8–12 and 13–18, closed on Saturday. The one place in the code that states the hours; the
 * site settings fall back to it, and footer, house pages, booking, structured data and llms.txt
 * read it from there.
 */
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const DEFAULT_OPENING_HOURS: OpeningHours[] = [
  { days: WEEKDAYS, opens: "08:00", closes: "12:00" },
  { days: WEEKDAYS, opens: "13:00", closes: "18:00" },
];

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SHORT: Record<Locale, Record<string, string>> = {
  de: { Monday: "Mo", Tuesday: "Di", Wednesday: "Mi", Thursday: "Do", Friday: "Fr", Saturday: "Sa", Sunday: "So" },
  en: { Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri", Saturday: "Sat", Sunday: "Sun" },
};

function dayRange(days: string[], locale: Locale) {
  const sorted = [...days].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const first = sorted[0];
  const last = sorted.at(-1)!;
  const consecutive = sorted.every((day, index) => index === 0 || ORDER.indexOf(day) === ORDER.indexOf(sorted[index - 1]) + 1);
  if (sorted.length > 2 && consecutive) return `${SHORT[locale][first]}–${SHORT[locale][last]}`;
  return sorted.map((day) => SHORT[locale][day]).join(", ");
}

function clock(value: string, locale: Locale) {
  const [hours, minutes] = value.split(":");
  const h = Number(hours);
  if (locale === "en") {
    const suffix = h >= 12 ? "pm" : "am";
    const twelve = h % 12 === 0 ? 12 : h % 12;
    return minutes === "00" ? `${twelve} ${suffix}` : `${twelve}:${minutes} ${suffix}`;
  }
  return minutes === "00" ? String(h) : `${h}:${minutes}`;
}

/** The days ("Mo–Fr") and their times ("8–12 und 13–18 Uhr") apart, one entry per group of days. */
export function openingHoursParts(hours: OpeningHours[], locale: Locale) {
  // Two spans on the same days (morning and afternoon) are one entry.
  const groups = new Map<string, string[]>();
  for (const row of hours) {
    const days = dayRange(row.days, locale);
    groups.set(days, [...(groups.get(days) ?? []), `${clock(row.opens, locale)}–${clock(row.closes, locale)}`]);
  }
  return [...groups].map(([days, spans]) => ({ days, times: `${spans.join(locale === "de" ? " und " : " and ")}${locale === "de" ? " Uhr" : ""}` }));
}

/** "Mo–Fr 8–12 und 13–18 Uhr" / "Mon–Fri 8 am–12 pm and 1 pm–6 pm", one line per group of days. */
export function formatOpeningHours(hours: OpeningHours[], locale: Locale) {
  return openingHoursParts(hours, locale).map((part) => `${part.days} ${part.times}`);
}

/** All of it in one line, groups of days set apart by a dot. */
export function openingHoursLine(hours: OpeningHours[], locale: Locale) {
  return formatOpeningHours(hours, locale).join(" · ");
}
