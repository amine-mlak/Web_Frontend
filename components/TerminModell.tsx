"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { eyebrow, kursiv } from "@/components/beispiel/stil";
import type { BookingDays, BookingService, BookingSetup } from "@/lib/bookings";
import { conversionContext } from "@/lib/conversion";
import { BOOKING_URL } from "@/lib/cta";
import { trackCompletion, trackLead } from "@/lib/form-tracking";
import { withLocale, type Locale } from "@/lib/i18n";
import { validateLeadFields } from "@/lib/lead-fields";
import { saveThanks } from "@/lib/thanks";
import { cn } from "@/lib/utils";

/**
 * Booking an appointment on /kontakt, after BEER's model "BEER Terminvereinbarung" (4 Dec 2026):
 * an opening with a photo, then the four questions on one page (kind of appointment, adviser, day
 * and time, contact details) beside the box "Auf einen Blick" that carries the booking button, and
 * the model's thank-you page as the confirmation. The booking button sits directly under the
 * privacy note at the end of the form (Christian Beer, 5 Dec 2026); the box is the summary only.
 *
 * With `paged` the same questions come one per screen with back and next
 * (/beispiel/termin-schritte), so BEER can compare both ways; everything else is shared.
 *
 * Services, people and free times are read live from the team's Microsoft Bookings calendar
 * through /api/booking (lib/bookings.ts), and a sent form is a real appointment in that calendar.
 */

export type TeamPerson = { name: string; role?: string; photo?: string; photoSrcSet?: string };
export type Vorfreude = { title: string; text: string; href: string; image: string; alt: string };
type Photo = { src: string; alt: string };

/** The four kitchen designers in the order BEER set for the booking. */
const DESIGNER_ORDER = ["Robert Stauber", "Christian Fellner", "Johannes Sperrer", "Robert Pecho"];
/** Bookings questions that ask for a code (Empfehlungscode, Gutscheincode …): answered in one line. */
const SHORT_ANSWER = /code|gutschein/i;
/** Portraits are upright with the head in the upper third: the round cut is drawn in on the face and keeps it in the middle. */
const FACE = "object-cover object-[50%_18%] origin-[50%_26%] translate-y-[16%] scale-[1.65]";

type Status = "idle" | "sending" | "done" | "error";
type Step = "service" | "staff" | "when" | "details";
type Booked = { title: string; place: string; minutes: number; date: string; time: string; staff: string; phone: string };

const DE = {
  progress: "Schritt {n} von {total}",
  progressLabel: "Fortschritt der Buchung",
  back: "Zurück",
  next: "Weiter",
  eyebrow: "Beratung & Termin",
  title: ["Der erste Schritt zu", "Ihrer Küche."],
  intro: "Suchen Sie sich in wenigen Schritten Ihren Wunschtermin aus – ganz in Ruhe, kostenlos und unverbindlich. Die Bestätigung erhalten Sie sofort per E-Mail.",
  points: ["Kostenlos & unverbindlich", "Ein fester Ansprechpartner", "Bestätigung sofort per E-Mail"],
  q1: "Wie dürfen wir Sie beraten?",
  hint1: "Beide Termine sind für Sie kostenlos und unverbindlich.",
  kinds: "Art des Termins",
  onSite: "vor Ort",
  phoneCall: "am Telefon",
  hour: "Stunde",
  hours: "Stunden",
  minutes: "Minuten",
  q2: "Mit wem möchten Sie sprechen?",
  hint2: "Vielleicht kennen Sie schon jemanden aus unserem Team – oder Sie nehmen einfach den nächsten freien Termin.",
  advisers: "Berater",
  anyone: "Ganz egal – wer zuerst Zeit hat",
  anyoneText: "Sie sehen alle freien Termine unseres Teams und kommen so am schnellsten zu Ihrer Beratung.",
  anyoneShort: "Wer zuerst Zeit hat",
  orAdviser: "Oder Ihr Wunschberater",
  q3: "Wann passt es Ihnen?",
  hint3: "Tage mit freien Terminen sind hervorgehoben. Wählen Sie erst den Tag, dann die Uhrzeit.",
  prev: "Voriger Monat",
  nextMonth: "Nächster Monat",
  freeTimes: "Freie Zeiten",
  time: "Uhrzeit",
  pickService: "Bitte wählen Sie zuerst oben Ihre Beratungsart – dann zeigen wir Ihnen die freien Zeiten.",
  pickDay: "Wählen Sie links einen Tag – die freien Uhrzeiten erscheinen hier.",
  loading: "Freie Zeiten werden geladen …",
  noneMonth: "In diesem Monat ist nichts mehr frei.",
  monthError: "Die freien Zeiten konnten nicht geladen werden.",
  retry: "Noch einmal versuchen",
  zone: "",
  clock: "Uhr",
  noteVisit: (length: string) => `Wir nehmen uns ab der gewählten Uhrzeit ${length} Zeit für Sie.`,
  noteCall: (length: string) => `Wir rufen Sie zur gewählten Uhrzeit an – rund ${length}.`,
  q4: "Wie erreichen wir Sie?",
  hint4: "Nur das Nötigste – damit wir Ihren Termin bestätigen und uns gut vorbereiten können.",
  name: "Vor- und Nachname",
  email: "E-Mail",
  phone: "Telefon",
  optional: "optional",
  required: "Pflichtfeld",
  namePlaceholder: "Maria Mustermann",
  emailPlaceholder: "maria@beispiel.de",
  phonePlaceholder: "0171 2345678",
  phoneHint: "Nur für kurze Rückfragen zu Ihrem Termin.",
  note: "Möchten Sie uns vorab etwas mitgeben?",
  notePlaceholder: "Zum Beispiel: Neubau oder Umbau, ungefähre Raumgröße, Wünsche und Ideen …",
  consent: ["Ich bin einverstanden, dass BEER meine Angaben für die Terminvereinbarung verwendet. Mehr dazu in der", "Datenschutzerklärung"],
  requiredNote: "Pflichtangaben",
  yours: "Ihr Termin",
  glance: "Auf einen Blick",
  kind: "Beratung",
  free: "kostenlos",
  adviser: "Ihr Berater",
  dateTime: "Datum & Uhrzeit",
  place: "Ort",
  notChosen: "Noch nicht gewählt",
  phoneTalk: "Telefonat – wir rufen Sie an",
  submit: "Termin jetzt buchen",
  sending: "Wird gebucht …",
  underSubmit: ["Kostenlos und unverbindlich.", "Die Bestätigung kommt sofort per E-Mail."],
  call: "Lieber kurz anrufen?",
  callText: "Wir sind gerne für Sie da:",
  phoneLabel: "08168 / 909910",
  // When the phone is answered (Christian Beer, 5 Dec 2026); not the showroom opening hours.
  phoneHours: "Mo–Fr 8–12 Uhr · 13–18 Uhr",
  doneWith: "mit",
  errService: "Bitte wählen Sie zuerst die Art der Beratung.",
  errWhen: "Bitte wählen Sie einen Tag und eine Uhrzeit.",
  errName: "Bitte Ihren Namen angeben.",
  errEmail: "Bitte eine gültige E-Mail-Adresse angeben.",
  errPhone: "Bitte eine Telefonnummer angeben.",
  errMessage: "Bitte die Angaben kürzen.",
  errAnswer: "Bitte diese Frage beantworten.",
  errTaken: "Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.",
  errSend: "Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: 08168 909910.",
  down: "Der Kalender ist gerade nicht erreichbar. Sie können direkt bei Microsoft Bookings buchen oder uns anrufen.",
  external: "Kalender bei Microsoft öffnen",
  sample: "Beispielansicht der Bestätigung – es wurde nichts gebucht.",
  doneEyebrow: "Ihr Termin ist gebucht",
  doneTitle: ["Vielen Dank –", "wir freuen uns auf Sie."],
  doneText: "Ihr Wunschtermin ist fest für Sie eingetragen. Die Bestätigung mit allen Details ist bereits auf dem Weg in Ihr E-Mail-Postfach.",
  showroom: "BEER Showroom",
  phoneTalkShort: "Telefonat",
  weCall: (phone: string) => (phone ? `Wir rufen Sie an unter ${phone}` : "Wir rufen Sie an"),
  nextEyebrow: "Die nächsten Schritte",
  nextTitle: "So geht es weiter",
  stepMail: "Bestätigung per E-Mail",
  stepMailText: "In wenigen Minuten erhalten Sie eine E-Mail mit allen Details und einem Kalendereintrag. Falls sie nicht ankommt, lohnt ein Blick in den Spam-Ordner.",
  stepPrepare: "Ein wenig Vorbereitung",
  stepPrepareText: "Bringen Sie gern mit, was Sie haben: Grundriss oder Raummaße, Fotos vom Raum und Bilder von Küchen, die Ihnen gefallen. Nichts davon ist Pflicht.",
  stepVisit: "Ihr Termin bei uns",
  stepVisitText: (length: string) => `Wir nehmen uns ${length} Zeit nur für Sie – in Ruhe, bei einer Tasse Kaffee, mitten in unserem Showroom.`,
  stepCall: "Ihr Gespräch mit uns",
  stepCallText: (length: string) => `Wir rufen Sie pünktlich an – rund ${length} für Ihre Fragen, ganz unverbindlich.`,
  reschedule: "Es kommt etwas dazwischen? Kein Problem – rufen Sie uns einfach an, wir finden gemeinsam einen neuen Termin:",
  wayEyebrow: "Ihr Weg zu uns",
  wayTitle: "Hier treffen wir uns",
  wayText: "Unser Showroom liegt direkt an der Manufaktur – Sie sehen also gleich, wo Ihre Küche entsteht.",
  route: "Route in Google Maps öffnen",
  untilEyebrow: "Bis dahin",
  untilTitle: "Ein wenig Vorfreude",
};

type Copy = typeof DE;

const EN: Copy = {
  progress: "Step {n} of {total}",
  progressLabel: "Booking progress",
  back: "Back",
  next: "Continue",
  eyebrow: "Consultation & appointment",
  title: ["The first step to", "your kitchen."],
  intro: "Choose the time that suits you in a few steps – unhurried, free and without obligation. You receive the confirmation by email at once.",
  points: ["Free & without obligation", "One fixed contact person", "Confirmation by email at once"],
  q1: "How may we advise you?",
  hint1: "Both appointments are free and without obligation.",
  kinds: "Kind of appointment",
  onSite: "on site",
  phoneCall: "by phone",
  hour: "hour",
  hours: "hours",
  minutes: "minutes",
  q2: "Who would you like to talk to?",
  hint2: "Perhaps you already know someone on our team – or you simply take the next free time.",
  advisers: "Adviser",
  anyone: "No preference – whoever is free first",
  anyoneText: "You see all free times of our team and get your appointment soonest.",
  anyoneShort: "Whoever is free first",
  orAdviser: "Or the adviser you prefer",
  q3: "When suits you?",
  hint3: "Days with free times are highlighted. Choose the day first, then the time.",
  prev: "Previous month",
  nextMonth: "Next month",
  freeTimes: "Free times",
  time: "Time",
  pickService: "Please choose the kind of appointment above first – then we show you the free times.",
  pickDay: "Choose a day in the calendar – the free times appear here.",
  loading: "Loading free times …",
  noneMonth: "Nothing is free in this month any more.",
  monthError: "The free times could not be loaded.",
  retry: "Try again",
  zone: "All times are German time.",
  clock: "",
  noteVisit: (length) => `From the time you choose, we take ${length} for you.`,
  noteCall: (length) => `We call you at the time you choose – about ${length}.`,
  q4: "How can we reach you?",
  hint4: "Only what we need to confirm your appointment and prepare for it.",
  name: "First and last name",
  email: "Email",
  phone: "Phone",
  optional: "optional",
  required: "required",
  namePlaceholder: "",
  emailPlaceholder: "name@example.com",
  phonePlaceholder: "+49 170 1234567",
  phoneHint: "Only for short questions about your appointment.",
  note: "Is there anything you would like to tell us beforehand?",
  notePlaceholder: "For example: new build or renovation, rough size of the room, wishes and ideas …",
  consent: ["I agree that BEER uses my details to arrange the appointment. More in the", "privacy policy"],
  requiredNote: "Required",
  yours: "Your appointment",
  glance: "At a glance",
  kind: "Consultation",
  free: "free",
  adviser: "Your adviser",
  dateTime: "Date & time",
  place: "Place",
  notChosen: "Not chosen yet",
  phoneTalk: "Phone call – we call you",
  submit: "Book appointment now",
  sending: "Booking …",
  underSubmit: ["Free and without obligation.", "The confirmation comes by email at once."],
  call: "Rather call?",
  callText: "We are glad to help:",
  phoneLabel: "+49 8168 909910",
  phoneHours: "Mon–Fri 8 am–12 pm · 1 pm–6 pm",
  doneWith: "with",
  errService: "Please choose the kind of appointment first.",
  errWhen: "Please choose a day and a time.",
  errName: "Please enter your name.",
  errEmail: "Please enter a valid email address.",
  errPhone: "Please enter a phone number.",
  errMessage: "Please shorten your details.",
  errAnswer: "Please answer this question.",
  errTaken: "This time has just been taken. Please choose another one.",
  errSend: "That did not work, sorry. Please try again or call us: +49 8168 909910.",
  down: "The calendar cannot be reached right now. You can book directly at Microsoft Bookings or call us.",
  external: "Open the calendar at Microsoft",
  sample: "Sample view of the confirmation – nothing was booked.",
  doneEyebrow: "Your appointment is booked",
  doneTitle: ["Thank you –", "we look forward to meeting you."],
  doneText: "Your appointment is entered for you. The confirmation with all details is on its way to your inbox.",
  showroom: "BEER showroom",
  phoneTalkShort: "Phone call",
  weCall: (phone) => (phone ? `We call you on ${phone}` : "We call you"),
  nextEyebrow: "The next steps",
  nextTitle: "What happens next",
  stepMail: "Confirmation by email",
  stepMailText: "In a few minutes you receive an email with all details and a calendar entry. If it does not arrive, please look in your spam folder.",
  stepPrepare: "A little preparation",
  stepPrepareText: "Bring what you have: a floor plan or room measurements, photos of the room and pictures of kitchens you like. None of it is required.",
  stepVisit: "Your appointment with us",
  stepVisitText: (length) => `We take ${length} just for you – unhurried, over a cup of coffee, in the middle of our showroom.`,
  stepCall: "Your call with us",
  stepCallText: (length) => `We call you on time – about ${length} for your questions, without obligation.`,
  reschedule: "Something has come up? No problem – just call us and we will find a new time together:",
  wayEyebrow: "Your way to us",
  wayTitle: "This is where we meet",
  wayText: "Our showroom is right next to the workshop – so you see at once where your kitchen is made.",
  route: "Open the route in Google Maps",
  untilEyebrow: "Until then",
  untilTitle: "Something to look forward to",
};

const COPY: Record<Locale, Copy> = { de: DE, en: EN };

/** English wording for what the calendar holds in German; anything not listed shows as it is. */
const EN_TEXT: Record<string, string> = {
  "Küchenplanung im Showroom": "Kitchen planning in the showroom",
  "Sie möchten direkt mit der Küchenplanung starten? Vereinbaren Sie hier Ihren kostenlosen und unverbindlichen Planungstermin in unserem Showroom.":
    "Ready to start planning your kitchen? Book your free planning appointment in our showroom, without obligation.",
  "Telefonische Erstberatung für Ihre Traumküche": "First consultation by phone",
  "Sie haben Interesse an einer individuellen Küche aus der Beer Küchenmanufaktur, haben jedoch vorab noch einige Fragen? Gerne rufen wir Sie zu Ihrem Wunschtermin an.":
    "You are interested in a kitchen made by BEER but have a few questions first? We will call you at the time you choose.",
  "Informationen zur Küche": "About your kitchen",
  "Haben Sie einen Empfehlungscode?": "Do you have a referral code?",
};

const WEEKDAYS: Record<Locale, string[]> = {
  de: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
};

const grey = "text-[#4A4A46]";
const card = "rounded-[14px] border text-left transition-colors";
const cardOff = "cursor-pointer border-[#ECE6DC] bg-white shadow-[0_1px_10px_rgba(60,45,25,0.06)] hover:border-[#D2C7B6]";
const cardOn = "border-bronze bg-cream";
const fieldBox =
  "mt-2.5 block w-full rounded-[10px] border border-[#CFC6B8] bg-white px-4 py-3.5 font-sans text-[15px] font-light text-ink placeholder:text-[#8A867E] focus:border-ink focus:outline-none";
const underlined = "border-b border-bronze pb-px !text-gold";

function pad(value: number) {
  return String(value).padStart(2, "0");
}
function monthOf(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}
function shiftMonth(month: string, by: number) {
  const [year, index] = month.split("-").map(Number);
  const moved = new Date(Date.UTC(year, index - 1 + by, 1));
  return `${moved.getUTCFullYear()}-${pad(moved.getUTCMonth() + 1)}`;
}
function endTime(start: string, minutes: number) {
  const [hours, mins] = start.split(":").map(Number);
  const total = hours * 60 + mins + minutes;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}
function initials(name: string) {
  return name
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
function clock() {
  return Date.now();
}

async function fetchJson(url: string): Promise<Record<string, unknown> | null> {
  const response = await fetch(url, { credentials: "same-origin", cache: "no-store" });
  const data: unknown = await response.json().catch(() => null);
  return response.ok && data && typeof data === "object" && "ok" in data && data.ok === true ? (data as Record<string, unknown>) : null;
}

async function fetchChallenge() {
  const data = await fetchJson("/api/lead/challenge").catch(() => null);
  return typeof data?.challenge === "string" ? data.challenge : "";
}

/** Paged: how long a screen takes to fade out, and the next one to fade in. */
const FADE_MS = 220;
const fade = "transition-opacity duration-[220ms] ease-out motion-reduce:transition-none";

const noChange = () => () => {};
/** ?ansicht=danke shows the confirmation with sample values, so it can be looked at without a booking. */
function wantsSample() {
  return new URLSearchParams(window.location.search).get("ansicht") === "danke";
}

export default function TerminModell({
  locale,
  team,
  heroFoto,
  vorfreude,
  showroomFoto,
  paged = false,
}: {
  locale: Locale;
  team: TeamPerson[];
  heroFoto?: Photo;
  vorfreude: Vorfreude[];
  showroomFoto?: Photo;
  /** One question per screen with back and next, instead of all four on one page. */
  paged?: boolean;
}) {
  const ui = COPY[locale];
  const tr = (value: string) => (locale === "en" ? (EN_TEXT[value] ?? value) : value);
  const baseId = useId();
  const loadedAt = useRef(0);
  const browsed = useRef(false);
  const moved = useRef(false);
  const fadeTimer = useRef(0);
  const sample = useSyncExternalStore(noChange, wantsSample, () => false);

  /** undefined: loading, null: not reachable. */
  const [setup, setSetup] = useState<BookingSetup | null | undefined>(undefined);
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(() => monthOf(today));
  const [months, setMonths] = useState<Record<string, BookingDays | "error">>({});
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", phone: "" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState<Step>("service");
  /** Paged: the screen on show is fading out before the next one comes in. */
  const [fading, setFading] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [challenge, setChallenge] = useState("");
  const [booked, setBooked] = useState<Booked | null>(null);

  // Services and people.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const data = await fetchJson("/api/booking").catch(() => null);
      if (cancelled) return;
      const services = data && Array.isArray(data.services) ? (data.services as BookingService[]) : [];
      const staff = Array.isArray(data?.staff) ? (data.staff as BookingSetup["staff"]) : [];
      setSetup(services.length > 0 ? { services, staff } : null);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const service = setup?.services.find((item) => item.id === serviceId);
  const firstMonth = monthOf(today);
  const lastMonth = service ? monthOf(new Date(today.getTime() + service.advanceDays * 24 * 60 * 60 * 1000)) : firstMonth;
  const key = `${serviceId}|${month}`;
  const loaded = serviceId ? months[key] : undefined;

  // Free times of the month on show. A first month with nothing free moves on to the next one.
  useEffect(() => {
    if (!serviceId || months[key] !== undefined) return;
    let cancelled = false;
    const load = async () => {
      const data = await fetchJson(`/api/booking?service=${encodeURIComponent(serviceId)}&month=${month}`).catch(() => null);
      if (cancelled) return;
      const days = data && data.days && typeof data.days === "object" ? (data.days as BookingDays) : null;
      setMonths((current) => ({ ...current, [key]: days ?? "error" }));
      if (days && Object.keys(days).length === 0 && !browsed.current && month < lastMonth) setMonth(shiftMonth(month, 1));
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [serviceId, month, key, months, lastMonth]);

  // The booking endpoint wants a challenge that is at least 1.5 s old; fetch it once a service is chosen.
  useEffect(() => {
    if (!serviceId) return;
    let cancelled = false;
    const load = async () => {
      const token = await fetchChallenge();
      if (cancelled) return;
      loadedAt.current = Date.now();
      setChallenge(token);
    };
    void load();
    const timer = window.setInterval(() => void load(), 8 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [serviceId]);

  // Paged: after a step change (not on the first view) the new heading takes the focus, for keyboards and screen readers.
  useEffect(() => {
    if (!moved.current) return;
    // The opening is only on the first screen, so the place is set once the new screen stands.
    document.getElementById("termin")?.scrollIntoView();
    document.getElementById(`${baseId}-${step}`)?.focus({ preventScroll: true });
  }, [step, baseId]);

  const days = loaded && loaded !== "error" ? loaded : {};
  const portraitOf = (name: string) => team.find((item) => item.name.trim().toLowerCase() === name.trim().toLowerCase());
  // Only the kitchen designers advise: people whose role in the CMS team list is "KüchenDesign"
  // (also "Teamleitung KüchenDesign"), in BEER's order. Should the calendar list nobody
  // with that role, everyone it lists is offered, so a booking stays possible.
  const isDesigner = (name: string) => /k(ü|ue)chendesign$/i.test(portraitOf(name)?.role?.trim() ?? "");
  const rank = (name: string) => {
    const at = DESIGNER_ORDER.indexOf(name.trim());
    return at < 0 ? DESIGNER_ORDER.length : at;
  };
  const peopleOf = (item: BookingService | undefined) => {
    const all = setup?.staff ?? [];
    // Before a kind of appointment is chosen: everyone who gives any of them.
    const listed = item ? all.filter((person) => item.staff.includes(person.id)) : all.filter((person) => (setup?.services ?? []).some((entry) => entry.staff.includes(person.id)));
    const designers = listed.filter((person) => isDesigner(person.name));
    return (designers.length ? designers : listed).slice().sort((a, b) => rank(a.name) - rank(b.name));
  };
  const people = peopleOf(service);
  const offered = new Set(people.map((item) => item.id));
  const activeStaff = offered.has(staffId) ? staffId : "";
  // A free time counts when the chosen person, or without a choice one of the designers, is free.
  const slotsOf = (day: string) => (days[day] ?? []).filter((slot) => (activeStaff ? slot.s.includes(activeStaff) : slot.s.some((id) => offered.has(id))));
  const freeDays = Object.keys(days)
    .filter((day) => slotsOf(day).length > 0)
    .sort();
  const activeDate = freeDays.includes(date) ? date : "";
  const slots = activeDate ? slotsOf(activeDate) : [];
  const activeTime = slots.some((slot) => slot.t === time) ? time : "";
  const person = people.find((item) => item.id === activeStaff);

  // Paged: the adviser step only exists when there is more than one person to choose between. The
  // count shows the steps the visitor really gets, the confirmation included.
  const steps: Step[] = ["service", ...(people.length > 1 ? (["staff"] as const) : []), "when", "details"];
  const total = steps.length + 1;
  const index = Math.max(0, steps.indexOf(step));
  const shows = (which: Step) => !paged || step === which;
  const numberOf = (which: Step, onePage: number) => (paged ? steps.indexOf(which) + 1 : onePage);
  const canGoOn = step === "service" ? Boolean(service) : step === "when" ? Boolean(activeDate && activeTime) : true;

  const intl = locale === "de" ? "de-DE" : "en-GB";
  const monthLabel = (value: string) => {
    const [year, at] = value.split("-").map(Number);
    return new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, at - 1, 1));
  };
  const dayLabel = (value: string) =>
    new Intl.DateTimeFormat(intl, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.parse(`${value}T00:00:00Z`));
  const withClock = (at: string) => `${at}${ui.clock ? ` ${ui.clock}` : ""}`;
  const span = (at: string, minutes: number, visit: boolean) => (visit ? `${at} – ${withClock(endTime(at, minutes))}` : withClock(at));
  const length = (minutes: number) => (minutes % 60 === 0 ? `${minutes / 60} ${minutes === 60 ? ui.hour : ui.hours}` : `${minutes} ${ui.minutes}`);

  function chooseService(id: string) {
    if (id !== serviceId) {
      browsed.current = false;
      setServiceId(id);
      setMonth(firstMonth);
      setDate("");
      setTime("");
    }
    setError("");
  }
  function chooseStaff(id: string) {
    setStaffId(id);
    setTime("");
    setError("");
  }
  function turnMonth(by: number) {
    browsed.current = true;
    setMonth(shiftMonth(month, by));
    setDate("");
    setTime("");
  }
  function reloadMonth() {
    setMonths((current) => Object.fromEntries(Object.entries(current).filter(([entry]) => entry !== key)));
  }
  function go(next: Step) {
    moved.current = true;
    window.clearTimeout(fadeTimer.current);
    // No fade for visitors who asked their system for less motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFading(false);
      setStep(next);
      return;
    }
    // The screen on show fades out, then the next one takes its place and fades in.
    setFading(true);
    fadeTimer.current = window.setTimeout(() => {
      setStep(next);
      setFading(false);
    }, FADE_MS);
  }
  function stop(message: string, target: string, at: Step) {
    setError(message);
    // Paged: what is missing may be on another screen; go there, its heading takes the focus.
    if (paged && at !== step) return go(at);
    const element = document.getElementById(target);
    element?.scrollIntoView({ block: "center" });
    element?.focus({ preventScroll: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const honeypot = String(new FormData(event.currentTarget).get("company_website") ?? "");
    if (!service) return stop(ui.errService, `${baseId}-service`, "service");
    if (!activeDate || !activeTime) return stop(ui.errWhen, `${baseId}-when`, "when");
    const checked = honeypot ? ({ ok: true, name: "", email: "", phone: "", message: "" } as const) : validateLeadFields(fields);
    if (!checked.ok) {
      const messages = { invalid_name: ui.errName, invalid_email: ui.errEmail, invalid_phone: ui.errPhone, invalid_message: ui.errMessage };
      return stop(messages[checked.reason], `${baseId}-${checked.field}`, "details");
    }
    const missing = service.questions.find((question) => question.required && !answers[question.id]?.trim());
    if (missing && !honeypot) return stop(ui.errAnswer, `${baseId}-q-${missing.id}`, "details");

    setStatus("sending");
    setError("");
    try {
      let token = challenge;
      if (!token) {
        token = await fetchChallenge();
        loadedAt.current = clock();
        setChallenge(token);
      }
      const wait = 1600 - (clock() - loadedAt.current);
      if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));

      const response = await fetch("/api/booking", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          challenge: token,
          company_website: honeypot,
          service: service.id,
          date: activeDate,
          time: activeTime,
          // Without a chosen person: the first designer who is free at that time, never someone else.
          staff: activeStaff || slots.find((slot) => slot.t === activeTime)?.s.find((id) => offered.has(id)) || "",
          name: checked.name,
          email: checked.email,
          phone: checked.phone,
          // Only what belongs to this kind of appointment.
          answers: Object.fromEntries(service.questions.map((question) => [question.id, answers[question.id] ?? ""]).filter(([, answer]) => answer)),
          locale,
          ...conversionContext(),
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const result = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
      if (!(response.ok && result.ok === true) && !honeypot) {
        setStatus("error");
        setChallenge("");
        if (result.error === "slot_taken") {
          // Someone was quicker: load the month afresh and send the visitor back to pick again.
          setTime("");
          reloadMonth();
          stop(ui.errTaken, `${baseId}-when`, "when");
        } else {
          setError(ui.errSend);
        }
        return;
      }
      if (!honeypot) {
        const eventId = typeof result.event_id === "string" ? result.event_id : "";
        trackCompletion("booking_complete", eventId, { form: "termin", service: tr(service.title) });
        await trackLead(eventId, { email: checked.email, phone: checked.phone, place: "" }, "termin");
      }
      const staffName = typeof result.staff === "string" ? result.staff : "";
      setBooked({ title: tr(service.title), place: service.place, minutes: service.minutes, date: activeDate, time: activeTime, staff: staffName, phone: fields.phone.trim() });
      setStatus("done");
      setChallenge("");
      window.scrollTo({ top: 0 });
      if (!honeypot) {
        // As on /kontakt: the confirmation shows here and the address becomes the thank-you page
        // that counts as the end of the form.
        const when = `${dayLabel(activeDate)}, ${withClock(activeTime)}`;
        saveThanks("booking", { name: fields.name.trim().split(/\s+/)[0] ?? "", lines: [tr(service.title), `${when}${staffName ? `, ${ui.doneWith} ${staffName}` : ""}`] });
        window.history.pushState(null, "", withLocale("/kontakt/danke", locale));
      }
    } catch {
      setStatus("error");
      setError(ui.errSend);
    }
  }

  // The confirmation: after a booking, or with ?ansicht=danke as a sample that books nothing.
  const sampleService = setup?.services.find((item) => item.place) ?? setup?.services[0];
  const shownBooking: Booked | null =
    status === "done" && booked
      ? booked
      : sample && sampleService
        ? {
            title: tr(sampleService.title),
            place: sampleService.place,
            minutes: sampleService.minutes,
            date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            time: "10:00",
            staff: peopleOf(sampleService)[0]?.name ?? "",
            phone: "",
          }
        : null;
  if (shownBooking) {
    const visit = Boolean(shownBooking.place);
    const shown = shownBooking.staff ? { ...(portraitOf(shownBooking.staff) ?? {}), name: shownBooking.staff } : undefined;
    return (
      <Confirmation
        ui={ui}
        note={status === "done" ? "" : ui.sample}
        booked={shownBooking}
        date={dayLabel(shownBooking.date)}
        time={span(shownBooking.time, shownBooking.minutes, visit)}
        length={length(shownBooking.minutes)}
        person={shown}
        vorfreude={vorfreude}
        showroomFoto={showroomFoto}
      />
    );
  }

  function calendar() {
    const [year, at] = month.split("-").map(Number);
    const blanks = (new Date(Date.UTC(year, at - 1, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(year, at, 0)).getUTCDate();
    const cells: (string | null)[] = [...Array<null>(blanks).fill(null), ...Array.from({ length: count }, (_, day) => `${month}-${pad(day + 1)}`)];
    return (
      <div>
        <div className="flex items-center justify-between">
          <RoundButton label={ui.prev} disabled={!service || month <= firstMonth} onClick={() => turnMonth(-1)}>
            ‹
          </RoundButton>
          <p className="font-serif text-[22px] font-medium text-ink" aria-live="polite">
            {monthLabel(month)}
          </p>
          <RoundButton label={ui.nextMonth} disabled={!service || month >= lastMonth} onClick={() => turnMonth(1)}>
            ›
          </RoundButton>
        </div>
        <div className={cn("mt-5 grid grid-cols-7 gap-1.5 text-center transition-opacity", service && loaded === undefined && "opacity-40")}>
          {WEEKDAYS[locale].map((name) => (
            <span key={name} className={`pb-1.5 font-sans text-[10px] uppercase tracking-[2px] ${grey}`} aria-hidden>
              {name}
            </span>
          ))}
          {cells.map((day, position) => {
            if (!day) return <span key={`blank-${position}`} />;
            const free = freeDays.includes(day);
            const on = day === activeDate;
            return (
              <button
                key={day}
                type="button"
                disabled={!free}
                aria-pressed={on}
                aria-label={dayLabel(day)}
                onClick={() => {
                  setDate(day);
                  setTime("");
                  setError("");
                }}
                className={cn(
                  "mx-auto flex aspect-square w-full max-w-[50px] items-center justify-center rounded-full font-sans text-[14px]",
                  on ? "bg-gold text-white" : free ? "cursor-pointer bg-cream text-ink hover:bg-[#E6DAC8]" : "text-[#B4AEA3]",
                )}
              >
                {Number(day.slice(8))}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const field = (name: "name" | "email" | "phone", type: string, autoComplete: string, placeholder: string, hint?: string) => (
    <label className="block font-sans text-[13px] font-medium text-ink">
      {ui[name]}
      <span aria-hidden> *</span>
      <span className="sr-only"> ({ui.required})</span>
      <input
        id={`${baseId}-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        aria-required
        placeholder={placeholder}
        value={fields[name]}
        onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))}
        className={fieldBox}
      />
      {hint ? <span className="mt-2 block font-sans text-[12px] font-normal text-[#8A867E]">{hint}</span> : null}
    </label>
  );

  // The calendar's question for free text takes the wording of the model; its answer still goes
  // into the calendar under the question the team set up there.
  const noteQuestion = service?.questions.find((question) => !SHORT_ANSWER.test(question.text) && !question.required);
  const visit = Boolean(service?.place);
  const row = "border-t border-[#DDD1BE] py-4";
  const rowLabel = "font-sans text-[12px] text-[#6B665D]";
  const rowValue = "mt-1.5 font-sans text-[14.5px] font-medium leading-[1.4] text-ink";
  const rowSub = `mt-1 font-sans text-[13px] ${grey}`;

  return (
    <div>
      {/* Opening */}
      {paged && index > 0 ? null : (
      <section className={cn("border-b border-[#ECE6DC] px-5 py-12 md:px-12 md:py-[66px]", paged && fade, fading && "opacity-0")}>
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 min-[901px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[901px]:gap-14">
          <div>
            <p className={eyebrow}>{ui.eyebrow}</p>
            <h1 className="mt-5 font-serif text-[38px] font-medium leading-[1.14] text-ink md:text-[46px]">
              {ui.title[0]} <em style={kursiv}>{ui.title[1]}</em>
            </h1>
            <p className={`mt-6 max-w-[480px] font-sans text-[16px] font-light leading-[1.65] ${grey}`}>{ui.intro}</p>
            <ul className={`mt-8 flex flex-wrap gap-x-6 gap-y-2.5 font-sans text-[13px] ${grey}`}>
              {ui.points.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <span className="h-px w-3.5 bg-bronze" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          {heroFoto ? (
            <div className="relative aspect-[8/5] bg-karte">
              <CmsImage src={heroFoto.src} alt={heroFoto.alt} fill priority sizes="(min-width:901px) 560px, 100vw" className="object-cover" />
            </div>
          ) : null}
        </div>
      </section>
      )}

      {/* Paged: at least a screen high, so the footer does not jump when a short screen follows a long one. */}
      <section id="termin" className={cn("scroll-mt-14 px-5 pt-12 pb-20 md:px-12 md:pt-[72px] md:pb-[110px]", paged && "min-h-svh")}>
        {setup === null ? (
          <div className="mx-auto max-w-[640px] text-center">
            <p className={`font-sans text-[16px] font-light leading-[1.7] ${grey}`}>{ui.down}</p>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={`${submitButton} mt-9 inline-block w-auto px-9`} data-umami-event="booking_new_tab">
              {ui.external}
            </a>
            <p className={`mt-10 font-sans text-[15px] font-light ${grey}`}>
              {ui.call}{" "}
              <a href="tel:+498168909910" className={underlined} data-umami-event="tel_click">
                {ui.phoneLabel}
              </a>
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="relative mx-auto grid max-w-[1122px] gap-12 min-[1001px]:grid-cols-[minmax(0,1fr)_286px] min-[1001px]:gap-[50px]">
            {/* Honeypot for bots; hidden from people and screen readers. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className={cn("min-w-0", paged && fade, fading && "opacity-0")}>
              {paged ? (
                <>
                  <p className={`mb-3.5 text-right font-sans text-[10px] uppercase tracking-[3px] ${grey}`}>{ui.progress.replace("{n}", String(index + 1)).replace("{total}", String(total))}</p>
                  <div className="h-px bg-[#E0DAD0]" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label={ui.progressLabel}>
                    <div className="-mt-px h-0.5 bg-messing transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${((index + 1) / total) * 100}%` }} />
                  </div>
                  {index > 0 ? (
                    <button type="button" onClick={() => go(steps[index - 1])} className={`mt-6 flex cursor-pointer items-center gap-2.5 font-sans text-[14px] hover:text-ink ${grey}`}>
                      <span aria-hidden>‹</span> {ui.back}
                    </button>
                  ) : null}
                </>
              ) : null}

              {/* 1: kind of appointment */}
              {shows("service") ? (
              <Question id={`${baseId}-service`} nr={numberOf("service", 1)} title={ui.q1} hint={ui.hint1} first bare={paged}>
                <div className="mt-7 grid gap-[18px] sm:grid-cols-2" role="radiogroup" aria-label={ui.kinds}>
                  {setup === undefined
                    ? [0, 1].map((item) => <div key={item} className="h-48 animate-pulse rounded-[14px] bg-karte motion-reduce:animate-none" />)
                    : setup.services.map((item) => {
                        const on = item.id === serviceId;
                        return (
                          <button key={item.id} type="button" role="radio" aria-checked={on} onClick={() => chooseService(item.id)} data-umami-event="booking_service" className={cn(card, "relative flex flex-col px-6 pt-7 pb-8", on ? cardOn : cardOff)}>
                            <Dot on={on} className="absolute top-6 right-6" />
                            <span className={`${eyebrow} pr-8 leading-[1.7]`}>
                              {length(item.minutes)} · {item.place ? ui.onSite : ui.phoneCall}
                            </span>
                            <span className="mt-4 font-serif text-[24px] font-medium leading-[1.25] text-ink">{tr(item.title)}</span>
                            <span className={`mt-3 font-sans text-[14px] font-light leading-[1.65] ${grey}`}>{tr(item.description)}</span>
                          </button>
                        );
                      })}
                </div>
              </Question>
              ) : null}

              {/* 2: adviser */}
              {shows("staff") ? (
              <Question id={`${baseId}-staff`} nr={numberOf("staff", 2)} title={ui.q2} hint={ui.hint2} first={paged} bare={paged}>
                <div role="radiogroup" aria-label={ui.advisers}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={activeStaff === ""}
                    onClick={() => chooseStaff("")}
                    className={cn(card, "mt-7 flex w-full items-center gap-5 px-6 py-5", activeStaff === "" ? cardOn : cardOff)}
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-bronze" aria-hidden>
                      <CalendarIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-sans text-[15px] font-medium text-ink">{ui.anyone}</span>
                      <span className={`mt-1 block font-sans text-[13px] font-light ${grey}`}>{ui.anyoneText}</span>
                    </span>
                    <Dot on={activeStaff === ""} />
                  </button>
                  {people.length ? <p className={`${eyebrow} mt-8 text-[10px]`}>{ui.orAdviser}</p> : null}
                  <div className="mt-4 grid grid-cols-2 gap-[18px] md:grid-cols-4">
                    {people.map((item) => {
                      const portrait = portraitOf(item.name);
                      const on = activeStaff === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => chooseStaff(item.id)}
                          className={cn(card, "relative flex flex-col items-center px-3 pt-6 pb-5 !text-center", on ? cardOn : cardOff)}
                        >
                          <Dot on={on} className="absolute top-3 right-3" />
                          <span className="relative flex size-[78px] items-center justify-center overflow-hidden rounded-full bg-cream">
                            {portrait?.photo ? (
                              <CmsImage src={portrait.photo} srcSet={portrait.photoSrcSet} alt="" fill sizes="78px" className={FACE} />
                            ) : (
                              <span className="font-serif text-[26px] font-medium text-bronze" aria-hidden>
                                {initials(item.name)}
                              </span>
                            )}
                          </span>
                          <span className="mt-4 font-sans text-[15px] font-medium text-ink">{item.name}</span>
                          {portrait?.role ? <span className={`mt-1 font-sans text-[13px] font-light ${grey}`}>{portrait.role}</span> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Question>
              ) : null}

              {/* 3: day and time */}
              {shows("when") ? (
              <Question id={`${baseId}-when`} nr={numberOf("when", 3)} title={ui.q3} hint={ui.hint3} first={paged} bare={paged}>
                <div className="mt-7 grid gap-10 md:grid-cols-[minmax(0,375fr)_minmax(0,361fr)] md:gap-[50px]">
                  {calendar()}
                  <div aria-live="polite">
                    {!service ? (
                      <p className={`rounded-[12px] bg-karte px-5 py-5 font-sans text-[14.5px] leading-[1.65] ${grey}`}>{ui.pickService}</p>
                    ) : (
                      <>
                        <p className={`${eyebrow} text-[10px]`}>{ui.freeTimes}</p>
                        {loaded === undefined ? (
                          <p className={`mt-4 font-sans text-[14.5px] font-light ${grey}`}>{ui.loading}</p>
                        ) : loaded === "error" ? (
                          <>
                            <p className={`mt-4 font-sans text-[14.5px] font-light ${grey}`}>{ui.monthError}</p>
                            <button type="button" onClick={reloadMonth} className="mt-3 cursor-pointer border-b border-ink pb-0.5 font-sans text-[14px] text-ink">
                              {ui.retry}
                            </button>
                          </>
                        ) : freeDays.length === 0 ? (
                          <p className={`mt-4 font-sans text-[14.5px] font-light ${grey}`}>{ui.noneMonth}</p>
                        ) : activeDate ? (
                          <>
                            <p className="mt-2.5 font-serif text-[22px] font-medium text-ink">{dayLabel(activeDate)}</p>
                            <div className="mt-5 grid grid-cols-3 gap-2.5" role="radiogroup" aria-label={ui.time}>
                              {slots.map((slot) => {
                                const on = slot.t === activeTime;
                                return (
                                  <button
                                    key={slot.t}
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    onClick={() => {
                                      setTime(slot.t);
                                      setError("");
                                    }}
                                    className={cn("rounded-full py-3 font-sans text-[14px]", on ? "bg-gold text-white" : "cursor-pointer bg-cream text-ink hover:bg-[#E6DAC8]")}
                                  >
                                    {slot.t}
                                  </button>
                                );
                              })}
                            </div>
                            <p className={`mt-5 font-sans text-[13.5px] font-light leading-[1.6] ${grey}`}>
                              {visit ? ui.noteVisit(length(service.minutes)) : ui.noteCall(length(service.minutes))}
                              {ui.zone ? ` ${ui.zone}` : ""}
                            </p>
                          </>
                        ) : (
                          <p className={`mt-4 font-sans text-[14.5px] font-light ${grey}`}>{ui.pickDay}</p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </Question>
              ) : null}

              {/* 4: contact details */}
              {shows("details") ? (
              <Question id={`${baseId}-details`} nr={numberOf("details", 4)} title={ui.q4} hint={ui.hint4} first={paged} bare={paged}>
                <div className="mt-7 grid gap-[18px] md:grid-cols-3">
                  {field("name", "text", "name", ui.namePlaceholder)}
                  {field("email", "email", "email", ui.emailPlaceholder)}
                  {field("phone", "tel", "tel", ui.phonePlaceholder, ui.phoneHint)}
                </div>
                {/* The questions the team set up for this kind of appointment in Microsoft Bookings. */}
                {(service?.questions ?? []).map((question) => {
                  const isNote = question.id === noteQuestion?.id;
                  return (
                    <label key={question.id} className="mt-7 block font-sans text-[13px] font-medium text-ink">
                      {isNote ? ui.note : tr(question.text)}
                      {question.required ? (
                        <>
                          <span aria-hidden> *</span>
                          <span className="sr-only"> ({ui.required})</span>
                        </>
                      ) : (
                        <span className="font-normal"> ({ui.optional})</span>
                      )}
                      {SHORT_ANSWER.test(question.text) ? (
                        // A code is one word: a single line, not a field for a paragraph.
                        <input
                          id={`${baseId}-q-${question.id}`}
                          type="text"
                          maxLength={120}
                          autoComplete="off"
                          required={question.required}
                          value={answers[question.id] ?? ""}
                          onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                          className={`${fieldBox} max-w-[320px]`}
                        />
                      ) : (
                        <textarea
                          id={`${baseId}-q-${question.id}`}
                          rows={4}
                          maxLength={1000}
                          required={question.required}
                          placeholder={isNote ? ui.notePlaceholder : undefined}
                          value={answers[question.id] ?? ""}
                          onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                          className={fieldBox}
                        />
                      )}
                    </label>
                  );
                })}
                <p className="mt-6 font-sans text-[12px] text-[#8A867E]">* {ui.requiredNote}</p>
                {/* The privacy note, and the booking button directly under it. */}
                <p className={`mt-7 font-sans text-[13.5px] leading-[1.6] ${grey}`}>
                  {ui.consent[0]}{" "}
                  <LocaleLink href="/datenschutz" className={underlined}>
                    {ui.consent[1]}
                  </LocaleLink>
                  .
                </p>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  data-umami-event="booking_submit"
                  className={cn(submitButton, "mt-4 sm:w-auto sm:px-14", status === "sending" && "cursor-default opacity-70")}
                >
                  {status === "sending" ? ui.sending : ui.submit}
                </button>
                <p role="alert" className="mt-4 font-sans text-[13.5px] leading-[1.5] text-destructive empty:hidden">
                  {error}
                </p>
                <p className={`mt-4 font-sans text-[12.5px] leading-[1.55] ${grey}`}>
                  {ui.underSubmit[0]} {ui.underSubmit[1]}
                </p>
              </Question>
              ) : null}

              {paged && step !== "details" ? (
                <>
                  <p role="alert" className="mt-6 font-sans text-[13.5px] leading-[1.5] text-destructive empty:hidden">
                    {error}
                  </p>
                  <button
                    type="button"
                    disabled={!canGoOn}
                    onClick={() => go(steps[index + 1])}
                    className={cn(submitButton, "mt-9 w-full sm:w-auto sm:px-14", !canGoOn && "cursor-default !bg-[#EDEAE4] !text-[#8A867E] hover:!bg-[#EDEAE4]")}
                  >
                    {ui.next}
                  </button>
                </>
              ) : null}
            </div>

            {/* Auf einen Blick */}
            <aside className="min-[1001px]:sticky min-[1001px]:top-28 min-[1001px]:self-start">
              <div className="rounded-[18px] bg-cream px-6 pt-9 pb-5">
                <p className={`${eyebrow} text-[10px]`}>{ui.yours}</p>
                <h2 className="mt-2.5 font-serif text-[25px] font-medium text-ink">{ui.glance}</h2>
                <dl className="mt-5">
                  <div className={row}>
                    <dt className={rowLabel}>{ui.kind}</dt>
                    <dd className={rowValue}>{service ? tr(service.title) : ui.notChosen}</dd>
                    {service ? (
                      <dd className={rowSub}>
                        {length(service.minutes)} · {ui.free}
                      </dd>
                    ) : null}
                  </div>
                  <div className={row}>
                    <dt className={rowLabel}>{ui.adviser}</dt>
                    <dd className={rowValue}>{person?.name ?? ui.anyoneShort}</dd>
                  </div>
                  <div className={row}>
                    <dt className={rowLabel}>{ui.dateTime}</dt>
                    <dd className={rowValue}>{activeDate ? dayLabel(activeDate) : ui.notChosen}</dd>
                    {service && activeTime ? <dd className={rowSub}>{span(activeTime, service.minutes, visit)}</dd> : null}
                  </div>
                  <div className={row}>
                    <dt className={rowLabel}>{ui.place}</dt>
                    <dd className={rowValue}>{service ? (visit ? service.place : ui.phoneTalk) : "–"}</dd>
                  </div>
                </dl>
                {/* On wide screens the box stays in view: a missing choice is named here too. */}
                {paged ? null : (
                  <p aria-hidden className="mt-4 hidden font-sans text-[13.5px] leading-[1.5] text-destructive empty:hidden min-[1001px]:block">
                    {error}
                  </p>
                )}
              </div>
              <div className="mt-7 px-1 font-sans text-[13.5px] leading-[1.6]">
                <p className="font-medium text-ink">{ui.call}</p>
                <p className={grey}>
                  {ui.callText}{" "}
                  <a href="tel:+498168909910" className={underlined} data-umami-event="tel_click">
                    {ui.phoneLabel}
                  </a>
                </p>
                <p className={grey}>{ui.phoneHours}</p>
              </div>
            </aside>
          </form>
        )}
      </section>
    </div>
  );
}

const submitButton =
  "block w-full cursor-pointer rounded-[8px] bg-ink px-5 py-4 text-center font-sans text-[12.5px] font-medium uppercase tracking-[1.6px] !text-[#FBF9F5] transition-colors hover:bg-black";

function Question({ id, nr, title, hint, first, bare, children }: { id: string; nr: number; title: string; hint: string; first?: boolean; bare?: boolean; children: ReactNode }) {
  return (
    <div className={cn(bare ? "pt-9" : "border-t border-[#E8E2DA] pt-8", !first && "mt-14 md:mt-[68px]")}>
      <h2 id={id} tabIndex={-1} className="flex scroll-mt-28 items-baseline gap-4 font-serif text-[26px] font-medium leading-[1.2] text-ink outline-none md:text-[28px]">
        <span className="text-[22px] text-bronze" aria-hidden>
          {nr}
        </span>
        {title}
      </h2>
      <p className={`mt-2 font-sans text-[14.5px] font-light leading-[1.6] ${grey}`}>{hint}</p>
      {children}
    </div>
  );
}

/** The round mark of a choice, as in the model. */
function Dot({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-full border bg-white", on ? "border-gold" : "border-[#B79A75]", className)} aria-hidden>
      {on ? <span className="size-2 rounded-full bg-gold" /> : null}
    </span>
  );
}

function RoundButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-cream font-sans text-[17px] text-ink hover:bg-[#E6DAC8] disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** The model's thank-you page: what was booked, what happens next, the way to the showroom and three things to look at. */
function Confirmation({
  ui,
  note,
  booked,
  date,
  time,
  length,
  person,
  vorfreude,
  showroomFoto,
}: {
  ui: Copy;
  note: string;
  booked: Booked;
  date: string;
  time: string;
  length: string;
  person?: TeamPerson;
  vorfreude: Vorfreude[];
  showroomFoto?: Photo;
}) {
  // A kind of appointment with a place is a visit to the showroom, one without is a call.
  const visit = Boolean(booked.place);
  const nextSteps = [
    { title: ui.stepMail, text: ui.stepMailText },
    { title: ui.stepPrepare, text: ui.stepPrepareText },
    visit ? { title: ui.stepVisit, text: ui.stepVisitText(length) } : { title: ui.stepCall, text: ui.stepCallText(length) },
  ];
  const line = "border-t border-[#DDD1BE] py-5";
  const small = "font-sans text-[12px] text-[#6B665D]";

  return (
    <div>
      {note ? <p className="bg-cream px-5 py-2.5 text-center font-sans text-[13px] text-ink">{note}</p> : null}
      <div className="bg-nacht px-5 py-20 text-center text-[#FBF9F5] md:px-12 md:py-[88px]">
        <span className="mx-auto flex size-[58px] items-center justify-center rounded-full border border-messing text-messing" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="mt-8 font-sans text-[11px] uppercase tracking-[3px] text-messing">{ui.doneEyebrow}</p>
        <span className="mx-auto mt-4 block h-px w-14 bg-messing" aria-hidden />
        <h1 className="mt-9 font-serif text-[34px] font-medium leading-[1.15] !text-[#FBF9F5] md:text-[46px]">
          {ui.doneTitle[0]} <em style={kursiv}>{ui.doneTitle[1]}</em>
        </h1>
        <p className="mx-auto mt-6 max-w-[540px] font-sans text-[16px] font-light leading-[1.7] text-[#D8D3C9]">{ui.doneText}</p>
      </div>

      <div className="px-5 py-16 md:px-12 md:py-[88px]">
        <div className="mx-auto max-w-[1122px]">
          <div className="grid gap-12 min-[861px]:grid-cols-[minmax(0,532fr)_minmax(0,532fr)] min-[861px]:gap-[58px]">
            <div className="self-start bg-cream px-7 py-9 md:px-9 md:py-10">
              <p className={eyebrow}>{ui.yours}</p>
              <p className="mt-3 font-serif text-[26px] font-medium leading-[1.2] text-ink md:text-[28px]">{booked.title}</p>
              <dl className="mt-6">
                <div className={line}>
                  <dt className={small}>{ui.dateTime}</dt>
                  <dd className="mt-1.5 font-sans text-[15.5px] font-medium text-ink">{date}</dd>
                  <dd className={`mt-1 font-sans text-[14.5px] ${grey}`}>{time}</dd>
                </div>
                <div className={line}>
                  <dt className={small}>{ui.place}</dt>
                  <dd className="mt-1.5 font-sans text-[15.5px] font-medium text-ink">{visit ? ui.showroom : ui.phoneTalkShort}</dd>
                  <dd className={`mt-1 font-sans text-[14.5px] ${grey}`}>{visit ? "Badendorf 6, 85395 Wolfersdorf" : ui.weCall(booked.phone)}</dd>
                </div>
                {person ? (
                  <div className="flex items-center gap-4 border-t border-[#DDD1BE] pt-5">
                    {person.photo ? (
                      <span className="relative size-[66px] shrink-0 overflow-hidden rounded-full bg-karte">
                        <CmsImage src={person.photo} srcSet={person.photoSrcSet} alt="" fill sizes="66px" className={FACE} />
                      </span>
                    ) : null}
                    <div>
                      <dt className={small}>{ui.adviser}</dt>
                      <dd className="mt-1 font-sans text-[15.5px] font-medium text-ink">{person.name}</dd>
                      {person.role ? <dd className={`mt-0.5 font-sans text-[14px] ${grey}`}>{person.role}</dd> : null}
                    </div>
                  </div>
                ) : null}
              </dl>
            </div>

            <div>
              <p className={eyebrow}>{ui.nextEyebrow}</p>
              <h2 className="mt-3 font-serif text-[30px] font-medium text-ink md:text-[34px]">{ui.nextTitle}</h2>
              <ol className="mt-7 border-t border-[#D9D2C6]">
                {nextSteps.map((item, index) => (
                  <li key={item.title} className="flex gap-7 border-b border-[#E8E2DA] py-6">
                    <span className="w-5 shrink-0 font-serif text-[24px] leading-none text-bronze" aria-hidden>
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-sans text-[15px] font-medium text-ink">{item.title}</p>
                      <p className={`mt-1.5 font-sans text-[14px] font-light leading-[1.75] ${grey}`}>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className={`mt-6 font-sans text-[14px] font-light leading-[1.75] ${grey}`}>
                {ui.reschedule}{" "}
                <a href="tel:+498168909910" className={underlined} data-umami-event="tel_click">
                  {ui.phoneLabel}
                </a>
              </p>
            </div>
          </div>

          {visit ? (
            <div className="mt-20 grid items-center gap-10 min-[861px]:mt-[110px] min-[861px]:grid-cols-2 min-[861px]:gap-[58px]">
              {showroomFoto ? (
                <div className="relative aspect-[13/9] bg-karte">
                  <CmsImage src={showroomFoto.src} alt={showroomFoto.alt} fill sizes="(min-width:861px) 532px, 100vw" className="object-cover" />
                </div>
              ) : null}
              <div>
                <p className={eyebrow}>{ui.wayEyebrow}</p>
                <h2 className="mt-3 font-serif text-[30px] font-medium text-ink md:text-[34px]">{ui.wayTitle}</h2>
                <p className={`mt-5 max-w-[440px] font-sans text-[16px] font-light leading-[1.7] ${grey}`}>{ui.wayText}</p>
                <address className={`mt-6 font-sans text-[14.5px] font-light leading-[1.9] not-italic ${grey}`}>
                  <span className="block font-medium text-ink">BEER Küchenmanufaktur</span>
                  Badendorf 6<br />
                  85395 Wolfersdorf
                </address>
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Badendorf+6%2C+85395+Wolfersdorf"
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-5 inline-block font-sans text-[14px] ${underlined}`}
                >
                  {ui.route}
                </a>
              </div>
            </div>
          ) : null}

          {vorfreude.length ? (
            <div className="mt-20 min-[861px]:mt-[110px]">
              <p className={eyebrow}>{ui.untilEyebrow}</p>
              <h2 className="mt-3 font-serif text-[30px] font-medium text-ink md:text-[34px]">{ui.untilTitle}</h2>
              <ul className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-3">
                {vorfreude.map((item) => (
                  <li key={item.title}>
                    <LocaleLink href={item.href} className="block">
                      <div className="relative aspect-[4/3] bg-karte">
                        <CmsImage src={item.image} alt={item.alt} fill sizes="(min-width:640px) 360px, 100vw" className="object-cover" />
                      </div>
                      <p className="mt-5 font-serif text-[22px] font-medium text-ink">{item.title}</p>
                      <p className={`mt-1.5 font-sans text-[14px] font-light leading-[1.7] ${grey}`}>{item.text}</p>
                    </LocaleLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.75h17M8 3.5v3M16 3.5v3M9 14.5l2 2 4-4" />
    </svg>
  );
}
