"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type Ref } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { eyebrow, kursiv } from "@/components/beispiel/stil";
import type { BookingDays, BookingService, BookingSetup } from "@/lib/bookings";
import { conversionContext } from "@/lib/conversion";
import { BOOKING_URL } from "@/lib/cta";
import { fieldHint } from "@/lib/field-hints";
import { trackCompletion, trackLead } from "@/lib/form-tracking";
import { withLocale, type Locale } from "@/lib/i18n";
import { validateLeadFields } from "@/lib/lead-fields";
import { saveThanks } from "@/lib/thanks";
import { cn } from "@/lib/utils";

/**
 * Booking an appointment on /kontakt in the five steps of BEER's template (kind of appointment,
 * adviser, day and time, contact details, confirmation). Services, people and free times are read
 * live from the team's Microsoft Bookings calendar through /api/booking (lib/bookings.ts), and the
 * booking lands in that calendar. Look and texts follow components/beispiel/TerminAblauf.tsx, data
 * and sending are the same as in the earlier four-step panel.
 *
 * A link can name an adviser (/kontakt?berater=robert-stauber#termin, see lib/berater.ts): the
 * booking then opens on the calendar with that person's free times.
 */

export type TeamPerson = { name: string; role?: string; photo?: string; photoSrcSet?: string };

/** The four kitchen designers in the order of BEER's booking template. */
const DESIGNER_ORDER = ["Robert Stauber", "Christian Fellner", "Johannes Sperrer", "Robert Pecho"];
/** Bookings questions that ask for a code (Empfehlungscode, Gutscheincode …): answered in one line. */
const SHORT_ANSWER = /code|gutschein/i;
/** Portraits are upright with the head in the upper third: the round cut is drawn in on the face and keeps it in the middle. */
const FACE = "object-cover object-[50%_18%] origin-[50%_26%] translate-y-[16%] scale-[1.65]";
export type Vorfreude = { title: string; text: string; href: string; image: string; alt: string };

type Status = "idle" | "sending" | "done" | "error";
type Step = "service" | "staff" | "when" | "details";
type Booked = { title: string; place: string; minutes: number; date: string; time: string; staff: string; phone: string };

const DE = {
  progress: "Schritt {n} von {total}",
  progressLabel: "Fortschritt der Buchung",
  back: "Zurück",
  next: "Weiter",
  title1: ["Termin", "buchen."],
  hint1: "Kostenlos und unverbindlich, direkt im Kalender unseres Teams.",
  kinds: "Art des Termins",
  phoneCall: "am Telefon",
  hour: "Stunde",
  hours: "Stunden",
  minutes: "Minuten",
  call: "Lieber telefonisch vereinbaren?",
  phoneLabel: "08168 909910",
  title2: ["Wer darf Sie", "persönlich beraten?"],
  hint2: "Vielleicht kennen Sie schon jemanden aus unserem Team – oder Sie nehmen einfach den nächsten freien Termin.",
  advisers: "Berater",
  anyone: "Ganz egal – wer zuerst Zeit hat",
  anyoneText: "Sie sehen alle freien Termine unseres Teams und kommen so am schnellsten zu Ihrer Beratung.",
  anyoneShort: "Wer zuerst Zeit hat",
  title3: "Wann passt es Ihnen?",
  hint3: "Tage mit freien Terminen sind hervorgehoben. Wählen Sie erst den Tag, dann die Uhrzeit.",
  prev: "Voriger Monat",
  nextMonth: "Nächster Monat",
  freeDays: "Verfügbare Tage",
  freeTimes: "Freie Zeiten",
  time: "Uhrzeit",
  pickDay: "Wählen Sie links einen Tag – die freien Uhrzeiten erscheinen hier.",
  loading: "Freie Zeiten werden geladen …",
  noneMonth: "In diesem Monat ist nichts mehr frei.",
  monthError: "Die freien Zeiten konnten nicht geladen werden.",
  retry: "Noch einmal versuchen",
  zone: "",
  clock: "Uhr",
  noteVisit: (length: string) => `Wir nehmen uns ab der gewählten Uhrzeit ${length} Zeit für Sie.`,
  noteCall: (length: string) => `Wir rufen Sie zur gewählten Uhrzeit an – rund ${length}.`,
  chosen: "Ihr ausgewählter Termin",
  change: "Ändern",
  title4: "Wie erreichen wir Sie?",
  hint4: "Nur das Nötigste – damit wir Ihren Termin bestätigen und uns gut vorbereiten können.",
  name: "Vor- und Nachname",
  email: "E-Mail",
  phone: "Telefon",
  required: "Pflichtfeld",
  namePlaceholder: "Maria Mustermann",
  emailPlaceholder: "maria@beispiel.de",
  phonePlaceholder: "0171 2345678",
  phoneHint: "Nur für kurze Rückfragen zu Ihrem Termin.",
  submit: "Termin buchen",
  sending: "Wird gebucht …",
  privacy: "Der Termin wird in den Kalender unseres Teams bei Microsoft Bookings eingetragen. Ihre Angaben verwenden wir nur für diesen Termin.",
  privacyLink: "Datenschutz",
  doneWith: "mit",
  errName: "Bitte Ihren Namen angeben.",
  errEmail: "Bitte eine gültige E-Mail-Adresse angeben.",
  errPhone: "Bitte eine Telefonnummer angeben.",
  errMessage: "Bitte die Angaben kürzen.",
  errAnswer: "Bitte diese Frage beantworten.",
  errTaken: "Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.",
  errSend: "Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: 08168 909910.",
  down: "Der Kalender ist gerade nicht erreichbar. Sie können direkt bei Microsoft Bookings buchen oder uns anrufen.",
  external: "Kalender bei Microsoft öffnen",
  doneEyebrow: "Ihr Termin ist gebucht",
  doneTitle: ["Vielen Dank –", "wir freuen uns auf Sie."],
  doneText: "Ihr Wunschtermin ist fest für Sie eingetragen. Die Bestätigung mit allen Details ist bereits auf dem Weg in Ihr E-Mail-Postfach.",
  yours: "Ihr Termin",
  dateTime: "Datum & Uhrzeit",
  place: "Ort",
  showroom: "BEER Showroom",
  phoneTalk: "Telefonat",
  weCall: (phone: string) => `Wir rufen Sie an unter ${phone}`,
  adviser: "Ihr Berater",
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
  reschedulePhone: "08168 / 909910",
  wayEyebrow: "Ihr Weg zu uns",
  wayTitle: "Hier treffen wir uns",
  wayText: "Unser Showroom liegt direkt an der Manufaktur – Sie sehen also gleich, wo Ihre Küche entsteht.",
  route: "Route in Google Maps öffnen",
  untilEyebrow: "Bis dahin",
  untilTitle: "Ein wenig Vorfreude",
  home: "Zurück zur Startseite",
};

type Copy = typeof DE;

const EN: Copy = {
  progress: "Step {n} of {total}",
  progressLabel: "Booking progress",
  back: "Back",
  next: "Continue",
  title1: ["Book an", "appointment."],
  hint1: "Free and without obligation, directly in our team's calendar.",
  kinds: "Kind of appointment",
  phoneCall: "by phone",
  hour: "hour",
  hours: "hours",
  minutes: "minutes",
  call: "Rather call?",
  phoneLabel: "+49 8168 909910",
  title2: ["Who would you like", "to talk to?"],
  hint2: "Perhaps you already know someone on our team – or you simply take the next free time.",
  advisers: "Adviser",
  anyone: "No preference – whoever is free first",
  anyoneText: "You see all free times of our team and get your appointment soonest.",
  anyoneShort: "Whoever is free",
  title3: "When suits you?",
  hint3: "Days with free times are highlighted. Choose the day first, then the time.",
  prev: "Previous month",
  nextMonth: "Next month",
  freeDays: "Available days",
  freeTimes: "Free times",
  time: "Time",
  pickDay: "Choose a day in the calendar – the free times appear here.",
  loading: "Loading free times …",
  noneMonth: "Nothing is free in this month any more.",
  monthError: "The free times could not be loaded.",
  retry: "Try again",
  zone: "All times are German time.",
  clock: "",
  noteVisit: (length) => `From the time you choose, we take ${length} for you.`,
  noteCall: (length) => `We call you at the time you choose – about ${length}.`,
  chosen: "Your chosen appointment",
  change: "Change",
  title4: "How can we reach you?",
  hint4: "Only what we need to confirm your appointment and prepare for it.",
  name: "First and last name",
  email: "Email",
  phone: "Phone",
  required: "required",
  namePlaceholder: "",
  emailPlaceholder: "",
  phonePlaceholder: "",
  phoneHint: "Only for short questions about your appointment.",
  submit: "Book appointment",
  sending: "Booking …",
  privacy: "The appointment is entered in our team's calendar at Microsoft Bookings. We use your details for this appointment only.",
  privacyLink: "Privacy",
  doneWith: "with",
  errName: "Please enter your name.",
  errEmail: "Please enter a valid email address.",
  errPhone: "Please enter a phone number.",
  errMessage: "Please shorten your details.",
  errAnswer: "Please answer this question.",
  errTaken: "This time has just been taken. Please choose another one.",
  errSend: "That did not work, sorry. Please try again or call us: +49 8168 909910.",
  down: "The calendar cannot be reached right now. You can book directly at Microsoft Bookings or call us.",
  external: "Open the calendar at Microsoft",
  doneEyebrow: "Your appointment is booked",
  doneTitle: ["Thank you –", "we look forward to meeting you."],
  doneText: "Your appointment is entered for you. The confirmation with all details is on its way to your inbox.",
  yours: "Your appointment",
  dateTime: "Date & time",
  place: "Place",
  showroom: "BEER showroom",
  phoneTalk: "Phone call",
  weCall: (phone) => `We call you on ${phone}`,
  adviser: "Your adviser",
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
  reschedulePhone: "+49 8168 909910",
  wayEyebrow: "Your way to us",
  wayTitle: "This is where we meet",
  wayText: "Our showroom is right next to the workshop – so you see at once where your kitchen is made.",
  route: "Open the route in Google Maps",
  untilEyebrow: "Until then",
  untilTitle: "Something to look forward to",
  home: "Back to the start page",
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

const pill = "inline-block cursor-pointer rounded-full px-[38px] py-[13px] font-sans text-[14px] transition-colors";
const lead = "font-sans text-[16px] font-light text-[#4A4A46]";
const quiet = "font-sans text-[15px] font-light text-[#4A4A46]";
const fieldBox =
  "mt-3 block w-full rounded-[10px] border border-[#D9CFC0] bg-white px-5 py-4 font-sans text-[16px] font-light text-ink placeholder:text-[#8A867E] focus:border-ink focus:outline-none";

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

export default function TerminBuchung({
  locale,
  team,
  vorfreude,
  showroomFoto,
}: {
  locale: Locale;
  team: TeamPerson[];
  vorfreude: Vorfreude[];
  showroomFoto?: { src: string; alt: string };
}) {
  const ui = COPY[locale];
  const tr = (value: string) => (locale === "en" ? (EN_TEXT[value] ?? value) : value);
  const baseId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const loadedAt = useRef(0);
  const browsed = useRef(false);
  const moved = useRef(false);

  /** undefined: loading, null: not reachable. */
  const [setup, setSetup] = useState<BookingSetup | null | undefined>(undefined);
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [month, setMonth] = useState("");
  const [months, setMonths] = useState<Record<string, BookingDays | "error">>({});
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", phone: "" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [challenge, setChallenge] = useState("");
  const [booked, setBooked] = useState<Booked | null>(null);
  const [today] = useState(() => new Date());
  const [step, setStep] = useState<Step>("service");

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
  const loaded = months[key];

  // Free times of the month on show. A first month with nothing free moves on to the next one.
  useEffect(() => {
    if (!serviceId || !month || months[key] !== undefined) return;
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

  // After a step change (not on the first view) the new heading takes the focus, for keyboards and screen readers.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step, status]);

  const days = loaded && loaded !== "error" ? loaded : {};
  const portraitOf = (name: string) => team.find((item) => item.name.trim().toLowerCase() === name.trim().toLowerCase());
  // Only the kitchen designers advise: people whose role in the CMS team list is "KüchenDesign"
  // (also "Teamleitung KüchenDesign"), in the order of BEER's template. Should the calendar list
  // nobody with that role, everyone it lists is offered, so a booking stays possible.
  const isDesigner = (name: string) => /k(ü|ue)chendesign$/i.test(portraitOf(name)?.role?.trim() ?? "");
  const rank = (name: string) => {
    const at = DESIGNER_ORDER.indexOf(name.trim());
    return at < 0 ? DESIGNER_ORDER.length : at;
  };
  const peopleOf = (item: BookingService | undefined) => {
    const listed = item ? (setup?.staff ?? []).filter((person) => item.staff.includes(person.id)) : [];
    const designers = listed.filter((person) => isDesigner(person.name));
    return (designers.length ? designers : listed).slice().sort((a, b) => rank(a.name) - rank(b.name));
  };
  const people = peopleOf(service);
  const offered = new Set(people.map((item) => item.id));
  // A free time counts when the chosen person, or without a choice one of the designers, is free.
  const slotsOf = (day: string) => (days[day] ?? []).filter((slot) => (staffId ? slot.s.includes(staffId) : slot.s.some((id) => offered.has(id))));
  const freeDays = Object.keys(days)
    .filter((day) => slotsOf(day).length > 0)
    .sort();
  // As in the template, no day is chosen until the visitor picks one.
  const activeDate = freeDays.includes(date) ? date : "";
  const slots = activeDate ? slotsOf(activeDate) : [];
  const activeTime = slots.some((slot) => slot.t === time) ? time : "";
  // With one person only there is nobody to choose between, so that person is shown.
  const person = people.find((item) => item.id === staffId) ?? (people.length === 1 ? people[0] : undefined);

  // The adviser step only exists when the chosen service (or, before a choice, any service) has more
  // than one person. The count shows the steps the visitor really gets: "of 5" with it, "of 4" without.
  const hasStaffStep = service ? people.length > 1 : (setup?.services ?? []).some((item) => peopleOf(item).length > 1);
  const steps: Step[] = ["service", ...(hasStaffStep ? (["staff"] as const) : []), "when", "details"];
  const total = steps.length + 1;
  const index = Math.max(0, steps.indexOf(step));
  const numberOf = (which: Step) => steps.indexOf(which) + 1;

  const intl = locale === "de" ? "de-DE" : "en-GB";
  const monthLabel = (value: string) => {
    const [year, at] = value.split("-").map(Number);
    return new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, at - 1, 1));
  };
  const dayLabel = (value: string) =>
    new Intl.DateTimeFormat(intl, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.parse(`${value}T00:00:00Z`));
  const withClock = (at: string) => `${at}${ui.clock ? ` ${ui.clock}` : ""}`;
  const whenLabel = (day: string, at: string) => `${dayLabel(day)}, ${withClock(at)}`;
  const length = (minutes: number) => (minutes % 60 === 0 ? `${minutes / 60} ${minutes === 60 ? ui.hour : ui.hours}` : `${minutes} ${ui.minutes}`);

  function go(next: Step) {
    moved.current = true;
    setStep(next);
    window.scrollTo({ top: 0 });
  }
  function back() {
    if (index > 0) go(steps[index - 1]);
  }
  function forward() {
    if (index < steps.length - 1) go(steps[index + 1]);
  }

  function chooseService(id: string) {
    if (id !== serviceId) {
      browsed.current = false;
      setServiceId(id);
      setStaffId("");
      setMonth(firstMonth);
      setDate("");
      setTime("");
    }
    setError("");
  }
  function chooseStaff(id: string) {
    setStaffId(id);
    setTime("");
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !service || !activeDate || !activeTime) return;
    const honeypot = String(new FormData(event.currentTarget).get("company_website") ?? "");
    const checked = honeypot ? ({ ok: true, name: "", email: "", phone: "", message: "" } as const) : validateLeadFields(fields);
    if (!checked.ok) {
      const messages = { invalid_name: ui.errName, invalid_email: ui.errEmail, invalid_phone: ui.errPhone, invalid_message: ui.errMessage };
      setError(messages[checked.reason]);
      document.getElementById(`${baseId}-${checked.field}`)?.focus();
      return;
    }
    const missing = service.questions.find((question) => question.required && !answers[question.id]?.trim());
    if (missing && !honeypot) {
      setError(ui.errAnswer);
      document.getElementById(`${baseId}-q-${missing.id}`)?.focus();
      return;
    }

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
          staff: staffId || (days[date] ?? []).find((slot) => slot.t === time)?.s.find((id) => offered.has(id)) || "",
          name: checked.name,
          email: checked.email,
          phone: checked.phone,
          answers,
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
          setError(ui.errTaken);
          setTime("");
          reloadMonth();
          go("when");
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
      moved.current = true;
      setStatus("done");
      setChallenge("");
      window.scrollTo({ top: 0 });
      if (!honeypot) {
        // The confirmation shows here, in the template's last step. The address becomes the
        // thank-you page (/kontakt/danke) that the contract counts as the end of the form; what
        // was booked is kept for it, so a reload there shows the same appointment.
        const when = whenLabel(activeDate, activeTime);
        saveThanks("booking", { name: fields.name.trim().split(/\s+/)[0] ?? "", lines: [tr(service.title), `${when}${staffName ? `, ${ui.doneWith} ${staffName}` : ""}`] });
        window.history.pushState(null, "", withLocale("/kontakt/danke", locale));
      }
    } catch {
      setStatus("error");
      setError(ui.errSend);
    }
  }

  if (status === "done" && booked) {
    const shown = booked.staff ? (portraitOf(booked.staff) ?? { name: booked.staff }) : undefined;
    return (
      <section id="termin" className="scroll-mt-14">
        <Confirmation
          ui={ui}
          booked={booked}
          date={dayLabel(booked.date)}
          time={booked.place ? `${booked.time} – ${withClock(endTime(booked.time, booked.minutes))}` : withClock(booked.time)}
          length={length(booked.minutes)}
          person={shown ? { ...shown, name: booked.staff } : undefined}
          vorfreude={vorfreude}
          showroomFoto={showroomFoto}
          headingRef={heading}
        />
      </section>
    );
  }

  const chosenBox = (change?: boolean) => {
    const portrait = person ? portraitOf(person.name) : undefined;
    return (
      <div className="border border-[#E5E1DA] bg-karte px-6 py-7 md:px-7">
        <p className={eyebrow}>{ui.chosen}</p>
        <p className="mt-3.5 font-serif text-[22px] font-medium leading-[1.3] text-ink md:text-[25px]">{whenLabel(activeDate, activeTime)}</p>
        <p className="mt-4 flex items-center gap-3 font-sans text-[14px] text-[#4A4A46]">
          {portrait?.photo ? (
            <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-cream">
              <CmsImage src={portrait.photo} srcSet={portrait.photoSrcSet} alt="" fill sizes="36px" className={FACE} />
            </span>
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center text-bronze" aria-hidden>
              <CalendarIcon />
            </span>
          )}
          {person?.name ?? ui.anyoneShort}
        </p>
        <p className="mt-2.5 flex items-center gap-3 font-sans text-[14px] text-[#4A4A46]">
          <span className="flex size-9 shrink-0 items-center justify-center text-bronze" aria-hidden>
            <HouseIcon />
          </span>
          {service ? tr(service.title) : ""}
        </p>
        {change ? (
          <button type="button" onClick={() => go("when")} className="mt-4 cursor-pointer border-b border-ink pb-0.5 font-sans text-[14px] text-ink">
            {ui.change}
          </button>
        ) : null}
      </div>
    );
  };

  function calendar() {
    const [year, at] = month.split("-").map(Number);
    const blanks = (new Date(Date.UTC(year, at - 1, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(year, at, 0)).getUTCDate();
    const cells: (string | null)[] = [...Array<null>(blanks).fill(null), ...Array.from({ length: count }, (_, day) => `${month}-${pad(day + 1)}`)];
    return (
      <div>
        <div className="flex items-center justify-between">
          <RoundButton label={ui.prev} disabled={month <= firstMonth} onClick={() => turnMonth(-1)}>
            ‹
          </RoundButton>
          <p className="font-serif text-[26px] font-medium text-ink md:text-[30px]" aria-live="polite">
            {monthLabel(month)}
          </p>
          <RoundButton label={ui.nextMonth} disabled={month >= lastMonth} onClick={() => turnMonth(1)}>
            ›
          </RoundButton>
        </div>
        <div className={cn("mt-6 grid grid-cols-7 gap-1.5 text-center transition-opacity md:gap-2", loaded === undefined && "opacity-40")}>
          {WEEKDAYS[locale].map((name) => (
            <span key={name} className="pb-2 font-sans text-[10px] uppercase tracking-[2.5px] text-[#4A4A46]" aria-hidden>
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
                  "mx-auto flex aspect-square w-full max-w-[60px] items-center justify-center rounded-full font-sans text-[14px]",
                  on ? "bg-ink text-paper" : free ? "cursor-pointer bg-cream text-ink hover:bg-[#E6DAC8]" : "text-[#C9C4BA]",
                )}
              >
                {Number(day.slice(8))}
              </button>
            );
          })}
        </div>
        <p className="mt-5 flex items-center gap-2.5 font-sans text-[13px] text-[#8A867E]">
          <span className="size-2.5 rounded-full bg-cream" aria-hidden /> {ui.freeDays}
        </p>
      </div>
    );
  }

  const field = (name: "name" | "email" | "phone", type: string, autoComplete: string, placeholder: string, hint?: string) => (
    <label className="block font-sans text-[15px] text-ink">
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
        placeholder={placeholder || fieldHint(autoComplete, locale)}
        value={fields[name]}
        onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))}
        className={fieldBox}
      />
      {hint ? <span className="mt-2.5 block font-sans text-[13px] font-light text-[#8A867E]">{hint}</span> : null}
    </label>
  );

  const stepHeading = "font-serif text-[32px] font-medium leading-[1.15] text-ink outline-none md:text-[42px]";
  const progress = ui.progress.replace("{n}", String(index + 1)).replace("{total}", String(total));

  return (
    <section id="termin" className="scroll-mt-14 px-5 pt-7 pb-24 md:px-12 md:pt-10 md:pb-[130px]">
      <div className="mx-auto max-w-[1024px]">
        {setup === null ? (
          <div className="mx-auto max-w-[640px] text-center">
            <h1 className="font-serif text-[40px] font-medium leading-[1.1] text-ink md:text-[56px]">
              {ui.title1[0]} <em style={kursiv}>{ui.title1[1]}</em>
            </h1>
            <p className={`${lead} mt-5 leading-[1.7]`}>{ui.down}</p>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={`${pill} mt-10 bg-ink !text-[#FBF9F5] hover:bg-black`} data-umami-event="booking_new_tab">
              {ui.external}
            </a>
            <p className={`${quiet} mt-12`}>
              {ui.call}{" "}
              <a href="tel:+498168909910" className="border-b border-ink pb-px !text-ink" data-umami-event="tel_click">
                {ui.phoneLabel}
              </a>
            </p>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div className="mx-auto max-w-[944px]">
              <p className="mb-4 text-right font-sans text-[10px] uppercase tracking-[3px] text-[#4A4A46]">{progress}</p>
              <div className="h-px bg-[#E0DAD0]" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label={ui.progressLabel}>
                <div className="-mt-px h-0.5 bg-messing transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${((index + 1) / total) * 100}%` }} />
              </div>
            </div>

            {index > 0 ? (
              <button type="button" onClick={back} className="mt-9 flex cursor-pointer items-center gap-2.5 font-sans text-[14px] text-[#4A4A46] hover:text-ink">
                <span aria-hidden>‹</span> {ui.back}
              </button>
            ) : null}

            {/* Step 1: kind of appointment */}
            {step === "service" ? (
              <div className="mt-14 text-center">
                <h1 ref={heading} tabIndex={-1} className="font-serif text-[40px] font-medium leading-[1.1] text-ink outline-none md:text-[56px]">
                  {ui.title1[0]} <em style={kursiv}>{ui.title1[1]}</em>
                </h1>
                <p className={`${lead} mt-5`}>{ui.hint1}</p>
                <div className="mt-12 grid gap-6 text-left md:grid-cols-2 md:gap-12" role="radiogroup" aria-label={ui.kinds}>
                  {setup === undefined
                    ? [0, 1].map((item) => <div key={item} className="h-64 animate-pulse border-2 border-[#E8E2DA] bg-karte motion-reduce:animate-none md:h-80" />)
                    : setup.services.map((item) => {
                        const on = item.id === serviceId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => chooseService(item.id)}
                            data-umami-event="booking_service"
                            className={cn(
                              "flex cursor-pointer flex-col border-2 px-7 py-9 text-left transition-colors md:px-10 md:py-11",
                              on ? "border-messing bg-karte" : "border-[#E8E2DA] hover:border-[#D2C7B6]",
                            )}
                          >
                            <span className="font-serif text-[26px] font-medium leading-[1.25] text-ink md:text-[30px]">{tr(item.title)}</span>
                            <span className="mt-5 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">{tr(item.description)}</span>
                            <span className={`${eyebrow} mt-auto pt-10 leading-[1.8]`}>
                              {length(item.minutes)} · {item.place || ui.phoneCall}
                            </span>
                          </button>
                        );
                      })}
                </div>
                <NextButton label={ui.next} disabled={!service} onClick={forward} />
                <p className={`${quiet} mt-12`}>
                  {ui.call}{" "}
                  <a href="tel:+498168909910" className="border-b border-ink pb-px !text-ink" data-umami-event="tel_click">
                    {ui.phoneLabel}
                  </a>
                </p>
              </div>
            ) : null}

            {/* Step 2: adviser */}
            {step === "staff" ? (
              <div className="mt-10 text-center">
                <h1 ref={heading} tabIndex={-1} className={stepHeading}>
                  {ui.title2[0]} <em style={kursiv}>{ui.title2[1]}</em>
                </h1>
                <p className={`${lead} mt-4`}>{ui.hint2}</p>
                <div role="radiogroup" aria-label={ui.advisers}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={staffId === ""}
                    onClick={() => chooseStaff("")}
                    className={cn(
                      "mt-11 flex w-full cursor-pointer items-center gap-6 border-2 px-6 py-6 text-left transition-colors md:px-9",
                      staffId === "" ? "border-messing bg-karte" : "border-[#E8E2DA] hover:border-[#D2C7B6]",
                    )}
                  >
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#E5DDD0] text-bronze" aria-hidden>
                      <CalendarIcon />
                    </span>
                    <span>
                      <span className="block font-serif text-[22px] font-medium text-ink md:text-[26px]">{ui.anyone}</span>
                      <span className="mt-1.5 block font-sans text-[14px] font-light text-[#4A4A46]">{ui.anyoneText}</span>
                    </span>
                  </button>
                  <div className="mt-11 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                    {people.map((item) => {
                      const portrait = portraitOf(item.name);
                      const on = staffId === item.id;
                      return (
                        <button key={item.id} type="button" role="radio" aria-checked={on} onClick={() => chooseStaff(item.id)} className="group flex cursor-pointer flex-col items-center">
                          <span
                            className={cn(
                              "relative flex size-[120px] items-center justify-center overflow-hidden rounded-full bg-cream outline-2 outline-offset-4 transition-[outline-color] md:size-[150px]",
                              on ? "outline-messing" : "outline-transparent group-hover:outline-[#E0D6C6]",
                            )}
                          >
                            {portrait?.photo ? (
                              <CmsImage src={portrait.photo} srcSet={portrait.photoSrcSet} alt="" fill sizes="150px" className={FACE} />
                            ) : (
                              <span className="font-serif text-[34px] font-medium text-bronze md:text-[40px]" aria-hidden>
                                {initials(item.name)}
                              </span>
                            )}
                          </span>
                          {portrait?.role ? <span className={`${eyebrow} mt-7`}>{portrait.role}</span> : null}
                          <span className={cn("font-serif text-[22px] font-medium text-ink md:text-[26px]", portrait?.role ? "mt-3" : "mt-7")}>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <NextButton label={ui.next} onClick={forward} />
              </div>
            ) : null}

            {/* Step 3: day and time */}
            {step === "when" ? (
              <div className="mt-10">
                <NumberedTitle nr={numberOf("when")} headingRef={heading}>
                  {ui.title3}
                </NumberedTitle>
                <p className={`${lead} mt-3`}>{ui.hint3}</p>
                <div className="mt-11 grid gap-12 min-[861px]:grid-cols-2 min-[861px]:gap-20">
                  {calendar()}
                  <div aria-live="polite">
                    <p className={eyebrow}>{ui.freeTimes}</p>
                    {loaded === undefined ? (
                      <p className={`${quiet} mt-5`}>{ui.loading}</p>
                    ) : loaded === "error" ? (
                      <>
                        <p className={`${quiet} mt-5`}>{ui.monthError}</p>
                        <button type="button" onClick={reloadMonth} className="mt-4 cursor-pointer border-b border-ink pb-0.5 font-sans text-[14px] text-ink">
                          {ui.retry}
                        </button>
                      </>
                    ) : freeDays.length === 0 ? (
                      <p className={`${quiet} mt-5`}>{ui.noneMonth}</p>
                    ) : activeDate ? (
                      <>
                        <p className="mt-3.5 font-serif text-[26px] font-medium text-ink md:text-[30px]">{dayLabel(activeDate)}</p>
                        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label={ui.time}>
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
                                className={cn(
                                  "rounded-full border py-3.5 font-sans text-[15px]",
                                  on ? "border-ink bg-ink text-paper" : "cursor-pointer border-[#E0DAD0] bg-white text-ink hover:border-ink",
                                )}
                              >
                                {slot.t}
                              </button>
                            );
                          })}
                        </div>
                        {service ? (
                          <p className="mt-7 font-sans text-[14px] font-light text-[#4A4A46]">
                            {service.place ? ui.noteVisit(length(service.minutes)) : ui.noteCall(length(service.minutes))}
                            {ui.zone ? ` ${ui.zone}` : ""}
                          </p>
                        ) : null}
                        {activeTime ? <div className="mt-8">{chosenBox()}</div> : null}
                      </>
                    ) : (
                      <p className={`${quiet} mt-5`}>{ui.pickDay}</p>
                    )}
                    <p role="alert" className="mt-5 font-sans text-[14px] text-destructive empty:hidden">
                      {error}
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  <NextButton label={ui.next} disabled={!activeDate || !activeTime} onClick={forward} />
                </div>
              </div>
            ) : null}

            {/* Step 4: contact details */}
            {step === "details" && service && activeTime ? (
              <form className="relative mt-10" onSubmit={submit} noValidate>
                {/* Honeypot for bots; hidden from people and screen readers. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <NumberedTitle nr={numberOf("details")} headingRef={heading}>
                  {ui.title4}
                </NumberedTitle>
                <p className={`${lead} mt-3`}>{ui.hint4}</p>
                <div className="mt-10 max-w-[640px]">{chosenBox(true)}</div>
                <div className="mt-12 grid gap-8 md:grid-cols-3">
                  {field("name", "text", "name", ui.namePlaceholder)}
                  {field("email", "email", "email", ui.emailPlaceholder)}
                  {field("phone", "tel", "tel", ui.phonePlaceholder, ui.phoneHint)}
                </div>
                {/* The questions the team set up for this service in Microsoft Bookings. */}
                {service.questions.map((question) => (
                  <label key={question.id} className="mt-9 block font-sans text-[15px] text-ink">
                    {tr(question.text)}
                    {question.required ? (
                      <>
                        <span aria-hidden> *</span>
                        <span className="sr-only"> ({ui.required})</span>
                      </>
                    ) : null}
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
                        rows={3}
                        maxLength={1000}
                        required={question.required}
                        value={answers[question.id] ?? ""}
                        onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                        className={fieldBox}
                      />
                    )}
                  </label>
                ))}
                <div className="mt-12 text-center">
                  <p role="alert" className="mb-5 font-sans text-[14px] text-destructive empty:hidden">
                    {error}
                  </p>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className={cn(pill, "bg-ink text-[#FBF9F5] hover:bg-black", status === "sending" && "cursor-default opacity-70")}
                    data-umami-event="booking_submit"
                  >
                    {status === "sending" ? ui.sending : ui.submit}
                  </button>
                  <p className="mx-auto mt-7 max-w-[560px] font-sans text-[13px] font-light leading-[1.9] text-[#4A4A46]">
                    {ui.privacy}{" "}
                    <LocaleLink href="/datenschutz" className="border-b border-ink pb-px !text-ink">
                      {ui.privacyLink}
                    </LocaleLink>
                  </p>
                </div>
              </form>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

function NextButton({ label, disabled, onClick }: { label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(pill, "mt-14", disabled ? "cursor-default bg-[#EDEAE4] text-[#8A867E]" : "bg-ink text-[#FBF9F5] hover:bg-black")}
    >
      {label}
    </button>
  );
}

function NumberedTitle({ nr, headingRef, children }: { nr: number; headingRef: Ref<HTMLHeadingElement>; children: ReactNode }) {
  return (
    <h1 ref={headingRef} tabIndex={-1} className="flex items-baseline gap-5 font-serif text-[32px] font-medium leading-[1.15] text-ink outline-none md:text-[42px]">
      <span className="text-bronze" aria-hidden>
        {nr}
      </span>
      {children}
    </h1>
  );
}

function RoundButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-karte font-sans text-[18px] text-ink hover:bg-cream disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** The last step: what was booked, what happens next, the way to the showroom and three things to look at. */
function Confirmation({
  ui,
  booked,
  date,
  time,
  length,
  person,
  vorfreude,
  showroomFoto,
  headingRef,
}: {
  ui: Copy;
  booked: Booked;
  date: string;
  time: string;
  length: string;
  person?: TeamPerson;
  vorfreude: Vorfreude[];
  showroomFoto?: { src: string; alt: string };
  headingRef: Ref<HTMLHeadingElement>;
}) {
  // A service with a place is a visit to the showroom, one without is a call.
  const visit = Boolean(booked.place);
  const nextSteps = [
    { title: ui.stepMail, text: ui.stepMailText },
    { title: ui.stepPrepare, text: ui.stepPrepareText },
    visit ? { title: ui.stepVisit, text: ui.stepVisitText(length) } : { title: ui.stepCall, text: ui.stepCallText(length) },
  ];

  return (
    <div>
      <div className="bg-paper px-5 py-20 text-center md:px-12 md:py-[120px]">
        <span className="mx-auto flex size-[60px] items-center justify-center rounded-full border border-messing text-bronze" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className={`${eyebrow} mt-9`}>{ui.doneEyebrow}</p>
        <span className="mx-auto mt-5 block h-px w-14 bg-messing" aria-hidden />
        <h1 ref={headingRef} tabIndex={-1} className="mt-10 font-serif text-[36px] font-medium leading-[1.15] text-ink outline-none md:text-[56px]">
          {ui.doneTitle[0]} <em style={kursiv}>{ui.doneTitle[1]}</em>
        </h1>
        <p className="mx-auto mt-7 max-w-[520px] font-sans text-[16px] font-light leading-[1.7] text-[#4A4A46]">{ui.doneText}</p>
      </div>

      <div className="bg-[#FCFBF9] px-5 py-20 md:px-12 md:py-[110px]">
        <div className="mx-auto max-w-[1024px]">
          <div className="grid gap-14 min-[861px]:grid-cols-[minmax(0,480fr)_minmax(0,480fr)] min-[861px]:gap-16">
            <div className="self-start bg-nacht px-7 py-10 text-[#FBF9F5] md:px-10 md:py-12">
              <p className="font-sans text-[11px] uppercase tracking-[3px] text-messing">{ui.yours}</p>
              <p className="mt-4 font-serif text-[28px] font-medium leading-[1.2] md:text-[32px]">{booked.title}</p>
              <dl className="mt-7">
                <div className="border-t border-white/15 py-6">
                  <dt className="font-sans text-[12px] text-[#B9B4AA]">{ui.dateTime}</dt>
                  <dd className="mt-2 font-sans text-[16px]">{date}</dd>
                  <dd className="mt-1 font-sans text-[15px] font-light text-[#D8D3C9]">{time}</dd>
                </div>
                <div className="border-t border-white/15 py-6">
                  <dt className="font-sans text-[12px] text-[#B9B4AA]">{ui.place}</dt>
                  <dd className="mt-2 font-sans text-[16px]">{visit ? ui.showroom : ui.phoneTalk}</dd>
                  <dd className="mt-1 font-sans text-[15px] font-light text-[#D8D3C9]">{visit ? "Badendorf 6, 85395 Wolfersdorf" : ui.weCall(booked.phone)}</dd>
                </div>
                {person ? (
                  <div className="flex items-center gap-5 border-t border-white/15 pt-6">
                    {person.photo ? (
                      <span className="relative size-[72px] shrink-0 overflow-hidden rounded-full bg-espresso">
                        <CmsImage src={person.photo} srcSet={person.photoSrcSet} alt="" fill sizes="72px" className={FACE} />
                      </span>
                    ) : null}
                    <div>
                      <dt className="font-sans text-[12px] text-[#B9B4AA]">{ui.adviser}</dt>
                      <dd className="mt-1.5 font-sans text-[16px]">{person.name}</dd>
                      {person.role ? <dd className="mt-0.5 font-sans text-[15px] font-light text-[#D8D3C9]">{person.role}</dd> : null}
                    </div>
                  </div>
                ) : null}
              </dl>
            </div>

            <div>
              <p className={eyebrow}>{ui.nextEyebrow}</p>
              <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">{ui.nextTitle}</h2>
              <ol className="mt-8 border-t border-[#E8DDD0]">
                {nextSteps.map((item, index) => (
                  <li key={item.title} className="flex gap-8 border-b border-[#E8DDD0] py-7">
                    <span className="w-6 shrink-0 font-serif text-[26px] leading-none text-bronze" aria-hidden>
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-sans text-[16px] text-ink">{item.title}</p>
                      <p className="mt-2 font-sans text-[14px] font-light leading-[1.9] text-[#4A4A46]">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-7 font-sans text-[14px] font-light leading-[1.9] text-[#4A4A46]">
                {ui.reschedule}{" "}
                <a href="tel:+498168909910" className="border-b border-bronze pb-px !text-gold" data-umami-event="tel_click">
                  {ui.reschedulePhone}
                </a>
              </p>
            </div>
          </div>

          {visit ? (
            <div className="mt-20 grid items-start gap-10 min-[861px]:mt-[130px] min-[861px]:grid-cols-2 min-[861px]:gap-16">
              {showroomFoto ? (
                <div className="relative aspect-[4/3] bg-karte">
                  <CmsImage src={showroomFoto.src} alt={showroomFoto.alt} fill sizes="(min-width:861px) 480px, 100vw" className="object-cover" />
                </div>
              ) : null}
              <div>
                <p className={eyebrow}>{ui.wayEyebrow}</p>
                <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">{ui.wayTitle}</h2>
                <p className="mt-6 max-w-[440px] font-sans text-[16px] font-light leading-[1.8] text-[#4A4A46]">{ui.wayText}</p>
                <address className="mt-7 font-sans text-[15px] font-light leading-[2.1] text-[#4A4A46] not-italic">
                  <span className="block font-normal text-ink">BEER Küchenmanufaktur</span>
                  Badendorf 6<br />
                  85395 Wolfersdorf
                </address>
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Badendorf+6%2C+85395+Wolfersdorf"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-block border-b border-bronze pb-[3px] font-sans text-[14px] !text-gold"
                >
                  {ui.route}
                </a>
              </div>
            </div>
          ) : null}

          {vorfreude.length ? (
            <div className="mt-20 min-[861px]:mt-[130px]">
              <p className={eyebrow}>{ui.untilEyebrow}</p>
              <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">{ui.untilTitle}</h2>
              <ul className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-3">
                {vorfreude.map((card) => (
                  <li key={card.title}>
                    <LocaleLink href={card.href} className="block">
                      <div className="relative aspect-[4/3] bg-karte">
                        <CmsImage src={card.image} alt={card.alt} fill sizes="(min-width:640px) 330px, 100vw" className="object-cover" />
                      </div>
                      <p className="mt-5 font-serif text-[22px] font-medium text-ink">{card.title}</p>
                      <p className="mt-1.5 font-sans text-[14px] font-light leading-[1.7] text-[#4A4A46]">{card.text}</p>
                    </LocaleLink>
                  </li>
                ))}
              </ul>
              <p className="mt-14 text-center">
                <LocaleLink href="/" className="border-b border-bronze pb-[3px] font-sans text-[14px] !text-gold">
                  {ui.home}
                </LocaleLink>
              </p>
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

function HouseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11l8-6.5 8 6.5v8.5H4zM10 19.5v-5h4v5" />
    </svg>
  );
}
