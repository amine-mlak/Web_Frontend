"use client";

import { useLenis } from "lenis/react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import LocaleLink from "@/components/LocaleLink";
import { formatSize } from "@/lib/application-files";
import { conversionContext } from "@/lib/conversion";
import { useLocale } from "@/components/LocaleProvider";
import { fieldHint } from "@/lib/field-hints";
import {
  apiErrorReason,
  trackFormAttempt,
  trackFormError,
  trackFormStart,
  trackFormSubmit,
  trackFormView,
  trackFormWizardStep,
  trackCompletion,
  trackLead,
} from "@/lib/form-tracking";
import { useRouter } from "next/navigation";
import { withLocale, type Locale } from "@/lib/i18n";
import { saveThanks } from "@/lib/thanks";
import {
  PLANNER_GROUPS,
  budgetBands,
  type PlannerContent,
  type PlannerGroup,
  type PlannerGroupKey,
  type PlannerOption,
} from "@/lib/kitchen-planner-model";
import { LEAD_FORM, validateLeadFields } from "@/lib/lead-fields";
import { NEWSLETTER_CONSENT } from "@/lib/newsletter";
import { PLAN_ACCEPT, PLAN_MAX_BYTES, planExtension } from "@/lib/plan-file";
import { cn } from "@/lib/utils";

/** The frame grows or shrinks to the next question's height instead of snapping to it. */
function growStage(stage: HTMLElement | null, from: number, timer: { current: number }) {
  if (!stage || !from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.clearTimeout(timer.current);
  stage.style.cssText = "";
  const to = stage.offsetHeight;
  if (Math.abs(to - from) < 8) return;
  stage.style.height = `${from}px`;
  stage.style.overflow = "clip";
  void stage.offsetHeight;
  stage.style.transition = "height 500ms cubic-bezier(0.22, 1, 0.36, 1)";
  stage.style.height = `${to}px`;
  timer.current = window.setTimeout(() => {
    stage.style.cssText = "";
  }, 540);
}

/**
 * The kitchen planner, one question per screen (after SieMatic's planner):
 * a single-choice answer moves on by itself, multiple choice needs at least
 * one answer before "Weiter", the budget needs a range or "Keine Angabe", and a floor plan
 * can be added after the budget or skipped.
 */

type Status = "idle" | "sending" | "done" | "error";
type Selection = Partial<Record<PlannerGroupKey, string[]>>;
type Screen = { kind: "group"; group: PlannerGroup } | { kind: "budget" } | { kind: "plan" } | { kind: "contact" };

const UI: Record<Locale, Record<string, string>> = {
  de: {
    progress: "Frage {n} von {total}",
    back: "Zurück",
    next: "Weiter",
    submit: "Beratung anfragen",
    sending: "Wird gesendet …",
    pickOne: "Bitte wählen Sie mindestens eine Antwort.",
    budgetTitle: "Welchen Rahmen haben Sie sich für Ihre Küche vorgestellt?",
    budgetHint: "Ehrliche Zahlen helfen uns, realistisch zu planen. Alles bleibt unverbindlich.",
    budgetLabel: "Ihr Budget",
    about: "ca. {amount} €",
    plan: "Grundriss",
    planTitle: "Haben Sie einen Grundriss Ihrer Küche?",
    planHint: "Wenn ja, laden Sie ihn gern hoch. Das ist freiwillig.",
    planDrop: "Datei auswählen oder hierher ziehen",
    planFormats: "PDF, JPG oder PNG, höchstens 8 MB",
    planRemove: "Datei entfernen",
    skip: "Überspringen",
    errFileType: "Diese Datei können wir nicht annehmen. Bitte als PDF, JPG oder PNG.",
    errFileSize: "Die Datei ist größer als 8 MB.",
    contactTitle: "Wie dürfen wir Sie erreichen?",
    newsletterOptional: "(Freiwillig; Sie erhalten dazu eine Bestätigungsmail.)",
    contactHint: "Ihre Antworten bereiten das Gespräch vor. Den Termin vereinbaren wir danach direkt mit Ihnen.",
    summary: "Ihre Auswahl",
    change: "Ändern",
    name: "Name",
    email: "E-Mail",
    phone: "Telefon",
    place: "PLZ / Ort",
    message: "Platz für alles, was Ihnen noch wichtig ist",
    required: "Pflichtfeld",
    noAnswer: "Keine Angabe",
    wishes: "Wünsche",
    budget: "Budget",
    errName: "Bitte Ihren Namen angeben.",
    errEmail: "Bitte eine gültige E-Mail-Adresse angeben.",
    errPhone: "Bitte eine Telefonnummer angeben.",
    errMessage: "Bitte die Nachricht kürzen (höchstens zwei Links).",
    errSend: "Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: 08168 909910.",
  },
  en: {
    progress: "Question {n} of {total}",
    back: "Back",
    next: "Next",
    submit: "Request a consultation",
    sending: "Sending …",
    pickOne: "Please choose at least one answer.",
    budgetTitle: "What budget do you have in mind for your kitchen?",
    budgetHint: "Honest numbers help us plan realistically. Nothing is binding.",
    budgetLabel: "Your budget",
    about: "approx. €{amount}",
    plan: "Floor plan",
    planTitle: "Do you have a floor plan of your kitchen?",
    planHint: "If so, you are welcome to upload it. This is optional.",
    planDrop: "Choose a file or drag it here",
    planFormats: "PDF, JPG or PNG, 8 MB at most",
    planRemove: "Remove file",
    skip: "Skip",
    errFileType: "We cannot accept this file. Please use PDF, JPG or PNG.",
    errFileSize: "The file is larger than 8 MB.",
    contactTitle: "How can we reach you?",
    newsletterOptional: "(Optional; you will get a confirmation e-mail.)",
    contactHint: "Your answers prepare the conversation. We then arrange the appointment with you directly.",
    summary: "Your choices",
    change: "Change",
    name: "Name",
    email: "Email",
    phone: "Phone",
    place: "Postcode / town",
    message: "Anything else that matters to you",
    required: "required",
    noAnswer: "Not specified",
    wishes: "Wishes",
    budget: "Budget",
    errName: "Please enter your name.",
    errEmail: "Please enter a valid email address.",
    errPhone: "Please enter a phone number.",
    errMessage: "Please shorten your message (two links at most).",
    errSend: "That did not work, sorry. Please try again or call us: +49 8168 909910.",
  },
};

// Short names for the summary (the screen headings are full questions).
const SHORT: Record<Locale, Record<PlannerGroupKey, string>> = {
  de: { style: "Stil", front: "Fronten", top: "Arbeitsplatte", griffe: "Griffe", appliances: "Geräte", wishes: "Wünsche", project: "Vorhaben", raum: "Raum", size: "Raumgröße", form: "Küchenform" },
  en: { style: "Style", front: "Fronts", top: "Worktop", griffe: "Handles", appliances: "Appliances", wishes: "Wishes", project: "Project", raum: "Room", size: "Room size", form: "Kitchen shape" },
};

/** The sketches (room, size, form) show half as large again as drawn; the files are twice the drawn size. */
const SKETCH_SCALE = 1.5;

// Tile width per grid. It has to be the same when preloading, so the browser picks the same file.
const PHOTO_SIZES = "(max-width: 639px) calc(50vw - 40px), (max-width: 1023px) 33vw, 300px";

/** Fetches a question's pictures ahead of time, so its tiles are full the moment it opens. */
function preloadScreen(item: Screen, done: Set<string>) {
  if (item.kind !== "group" || done.has(item.group.group)) return;
  done.add(item.group.group);
  for (const option of item.group.options) {
    if (!option.image) continue;
    const image = new Image();
    image.fetchPriority = "low";
    if (option.image.srcSet) {
      image.sizes = PHOTO_SIZES;
      image.srcset = option.image.srcSet;
    }
    image.src = option.image.src;
  }
}

async function fetchChallenge() {
  const response = await fetch("/api/lead/challenge", { method: "GET", credentials: "same-origin", cache: "no-store" });
  if (!response.ok) return "";
  const data: unknown = await response.json().catch(() => null);
  return data && typeof data === "object" && "challenge" in data && typeof data.challenge === "string" ? data.challenge : "";
}

// The lead challenge must be at least 1.5 s old; this keeps the timing out of render code.
function msSince(timestamp: number) {
  return Date.now() - timestamp;
}

export default function KitchenPlanner({ content, headingLevel = "h2" }: { content: PlannerContent; headingLevel?: "h1" | "h2" }) {
  const locale = content.locale;
  const router = useRouter();
  const ui = UI[locale];
  const Heading = headingLevel;
  const baseId = useId();
  const screenHeading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const mountedAt = useRef(0);
  const started = useRef(false);
  const seen = useRef(false);
  const tracked = useRef(new Set<string>());
  const moved = useRef(false);
  const advanceTimer = useRef(0);
  const leaveTimer = useRef(0);
  const heightTimer = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const fromHeight = useRef(0);
  const preloaded = useRef(new Set<string>());
  const lenis = useLenis();

  // Wishes are an optional note on the appliance screen, not a screen of their own.
  const screens = useMemo<Screen[]>(
    () => [
      ...content.groups.filter((group) => group.group !== "wishes" && group.options.length > 0).map((group) => ({ kind: "group" as const, group })),
      { kind: "budget" },
      { kind: "plan" },
      { kind: "contact" },
    ],
    [content.groups],
  );
  const wishes = content.groups.find((group) => group.group === "wishes");

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">();
  const [leaving, setLeaving] = useState(false);
  const [near, setNear] = useState(false);
  const [selection, setSelection] = useState<Selection>({});
  const [notes, setNotes] = useState<{ style: string; form: string; wishes: string }>({ style: "", form: "", wishes: "" });
  // The budget slider (BEER's planner design): its position 0–100, and whether the visitor has
  // set a figure ("value"), said "Keine Angabe" ("none") or not answered yet (null).
  const [budgetPos, setBudgetPos] = useState(50);
  const [budgetChoice, setBudgetChoice] = useState<"value" | "none" | null>(null);
  const [plan, setPlan] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", place: "", message: "" });
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [challenge, setChallenge] = useState("");

  const screen = screens[Math.min(index, screens.length - 1)];
  const last = index === screens.length - 1;
  const bands = useMemo(() => budgetBands(content.budget), [content.budget]);
  // The middle of the slider is the middle figure; each half runs evenly to its end, in steps of 1.000 €.
  const budgetValue =
    Math.round(
      (budgetPos <= 50
        ? content.budget.min + ((content.budget.mid - content.budget.min) * budgetPos) / 50
        : content.budget.mid + ((content.budget.max - content.budget.mid) * (budgetPos - 50)) / 50) / 1000,
    ) * 1000;
  const euros = (value: number) => value.toLocaleString(locale === "en" ? "en-GB" : "de-DE");
  const budgetText = ui.about.replace("{amount}", euros(budgetValue)) + (budgetValue >= content.budget.max ? " +" : "");
  // The range the figure lies in goes along too: the CRM sorts enquiries by it.
  const pickedBand = budgetChoice === "value" ? bands.find((band) => budgetValue >= band.from && (band.to === undefined || budgetValue < band.to)) : undefined;

  useEffect(() => {
    mountedAt.current = Date.now();
    let cancelled = false;
    const load = async () => {
      const token = await fetchChallenge().catch(() => "");
      if (!cancelled) setChallenge(token);
    };
    void load();
    const timer = window.setInterval(() => void load(), 8 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(advanceTimer.current);
    };
  }, []);

  useEffect(() => {
    const node = formRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (seen.current || !entries.some((entry) => entry.isIntersecting)) return;
        seen.current = true;
        trackFormView();
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The planner also sits far down the homepage: nothing loads until it comes close.
  useEffect(() => {
    const node = formRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Always have the next two questions ready, unless the visitor asked to save data.
  useEffect(() => {
    if (!near) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const timer = window.setTimeout(() => {
      for (const item of screens.slice(index + 1, index + 3)) preloadScreen(item, preloaded.current);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [near, index, screens]);

  // After moving on, put the question in view before it paints and move focus to it. A smooth
  // scroll here would run while the content changes height, which reads as the page jumping.
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    screenHeading.current?.focus({ preventScroll: true });
    growStage(stageRef.current, fromHeight.current, heightTimer);
    fromHeight.current = 0;
    const top = (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 56;
    if (Math.abs(window.scrollY - top) <= 40) return;
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    } else {
      window.scrollTo({ top, behavior: "instant" });
    }
  }, [index, status, lenis]);

  // The question on screen fades out first, then the next one comes in, as the header menu does.
  function swap(towards: "forward" | "back", next: (current: number) => number) {
    window.clearTimeout(leaveTimer.current);
    const apply = () => {
      moved.current = true;
      fromHeight.current = stageRef.current?.offsetHeight ?? 0;
      setLeaving(false);
      setDirection(towards);
      setIndex((current) => Math.max(0, Math.min(next(current), screens.length - 1)));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    setDirection(towards);
    setLeaving(true);
    leaveTimer.current = window.setTimeout(apply, 220);
  }

  function screenKey(item: Screen) {
    return item.kind === "group" ? item.group.group : item.kind;
  }

  function markStart() {
    if (started.current) return;
    started.current = true;
    trackFormStart(screenKey(screen));
  }

  function answered(item: Screen) {
    if (item.kind === "group") return (selection[item.group.group] ?? []).length > 0;
    if (item.kind === "budget") return budgetChoice !== null;
    return true;
  }

  function goTo(next: number) {
    window.clearTimeout(advanceTimer.current);
    if (next > index) {
      if (!answered(screen)) {
        setError(ui.pickOne);
        trackFormError("invalid_choice", screenKey(screen));
        return;
      }
      if (!tracked.current.has(screenKey(screen))) {
        tracked.current.add(screenKey(screen));
        trackFormWizardStep(screenKey(screen));
      }
    }
    setError("");
    setStatus((current) => (current === "error" ? "idle" : current));
    swap(next < index ? "back" : "forward", () => next);
  }

  function choose(group: PlannerGroup, option: PlannerOption) {
    markStart();
    setError("");
    const multi = PLANNER_GROUPS[group.group].multi;
    const picked = selection[group.group] ?? [];
    const has = picked.includes(option.value);
    const next = multi
      ? has ? picked.filter((value) => value !== option.value) : [...picked, option.value]
      : [option.value];
    setSelection((current) => ({ ...current, [group.group]: next }));
    // Single choice moves on by itself, unless the answer opens a text field.
    if (!multi && !option.freeText) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => {
        if (!tracked.current.has(group.group)) {
          tracked.current.add(group.group);
          trackFormWizardStep(group.group);
        }
        swap("forward", (current) => current + 1);
      }, 180);
    }
  }

  function labelOf(group: PlannerGroupKey, value: string) {
    return content.groups.find((item) => item.group === group)?.options.find((option) => option.value === value)?.label ?? value;
  }

  const summary = [
    ...screens.flatMap((item, at) => {
      if (item.kind !== "group") return [];
      const key = item.group.group;
      const values = (selection[key] ?? []).map((value) => labelOf(key, value));
      const note = key === "style" ? notes.style : key === "form" ? notes.form : "";
      return [{ key, at, label: SHORT[locale][key], value: values.length ? values.join(", ") + (note ? ` (${note})` : "") : "—" }];
    }),
    ...(notes.wishes.trim()
      ? [{ key: "wishes", at: screens.findIndex((item) => item.kind === "group" && item.group.group === "appliances"), label: ui.wishes, value: notes.wishes.trim() }]
      : []),
    {
      key: "budget",
      at: screens.findIndex((item) => item.kind === "budget"),
      label: ui.budget,
      value: budgetChoice === "value" ? budgetText : ui.noAnswer,
    },
    ...(plan ? [{ key: "plan", at: screens.findIndex((item) => item.kind === "plan"), label: ui.plan, value: plan.name }] : []),
  ];

  // Moving the slider sets a figure; "Keine Angabe" stands for no figure. "Weiter" moves on.
  function setBudget(position: number) {
    markStart();
    setError("");
    setBudgetPos(position);
    setBudgetChoice("value");
  }
  function toggleNoBudget() {
    markStart();
    setError("");
    setBudgetChoice((current) => (current === "none" ? null : "none"));
  }

  /** Takes the picked or dropped floor plan, checked against the same limits as the server. */
  function pickPlan(picked: File | undefined) {
    if (!picked) return;
    markStart();
    if (!planExtension(picked.name)) return setError(ui.errFileType);
    if (picked.size > PLAN_MAX_BYTES) return setError(ui.errFileSize);
    setError("");
    setPlan(picked);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!last) {
      goTo(index + 1);
      return;
    }
    if (status === "sending") return;
    markStart();
    trackFormAttempt("kontakt");

    const honeypot = String(new FormData(event.currentTarget).get("company_website") ?? "");
    const fields = honeypot
      ? ({ ok: true, name: "", email: "", phone: "", message: "" } as const)
      : validateLeadFields(contact);
    if (!fields.ok) {
      const messages = { invalid_name: ui.errName, invalid_email: ui.errEmail, invalid_phone: ui.errPhone, invalid_message: ui.errMessage };
      setError(messages[fields.reason]);
      trackFormError(fields.reason, "kontakt");
      document.getElementById(`${baseId}-${fields.field}`)?.focus();
      return;
    }

    setStatus("sending");
    setError("");
    try {
      let token = challenge;
      if (!token) {
        token = await fetchChallenge();
        setChallenge(token);
        await new Promise((resolve) => window.setTimeout(resolve, 1600));
      } else {
        const wait = 1600 - msSince(mountedAt.current);
        if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
      }

      const data = JSON.stringify({
        challenge: token,
        company_website: honeypot,
        name: fields.name,
        email: fields.email,
        phone: fields.phone,
        message: fields.message,
        place: contact.place,
        answers: selection,
        notes,
        budget: budgetChoice === "value" ? budgetValue : undefined,
        budget_range: pickedBand?.id,
        // Only when ticked: n8n then sends the newsletter confirmation mail (double opt-in).
        newsletter: newsletter || undefined,
        locale,
        ...conversionContext(),
      });
      // With a floor plan the lead travels as a form: the answers in "payload", the file beside them.
      let body: BodyInit = data;
      if (plan) {
        const upload = new FormData();
        upload.append("payload", data);
        upload.append("grundriss", plan, plan.name);
        body = upload;
      }
      const response = await fetch("/api/lead", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: plan ? undefined : { "content-type": "application/json" },
        body,
      });
      const payload: unknown = await response.json().catch(() => null);
      const ok = response.ok && payload && typeof payload === "object" && "ok" in payload && payload.ok === true;
      if (!ok && !honeypot) {
        trackFormError(apiErrorReason(response.status), "kontakt");
        setStatus("error");
        setError(ui.errSend);
        return;
      }
      if (!honeypot) {
        trackFormWizardStep("kontakt");
        trackFormSubmit();
        const eventId = payload && typeof payload === "object" && "event_id" in payload && typeof payload.event_id === "string" ? payload.event_id : "";
        trackCompletion("quiz_complete", eventId, { form: LEAD_FORM });
        await trackLead(eventId, { email: fields.email, phone: fields.phone, place: contact.place });
        // The thank-you page (/beratung/danke) is the end of the planner, as the contract asks.
        saveThanks("planner", { name: contact.name.trim().split(/\s+/)[0] ?? "" });
        router.push(withLocale("/beratung/danke", locale));
      }
      moved.current = true;
      setStatus("done");
      setChallenge(await fetchChallenge().catch(() => ""));
    } catch {
      trackFormError("network", "kontakt");
      setStatus("error");
      setError(ui.errSend);
    }
  }

  const heading = screen.kind === "group" ? screen.group.label : screen.kind === "budget" ? ui.budgetTitle : screen.kind === "plan" ? ui.planTitle : ui.contactTitle;
  const hint =
    screen.kind === "group" ? (PLANNER_GROUPS[screen.group.group].multi ? screen.group.hint : undefined) : screen.kind === "budget" ? ui.budgetHint : screen.kind === "plan" ? ui.planHint : ui.contactHint;
  const needsNext =
    screen.kind !== "group" || PLANNER_GROUPS[screen.group.group].multi || screen.group.options.some((option) => option.freeText && (selection[screen.group.group] ?? []).includes(option.value));
  // Where a question is taller than a small screen, "Weiter" stays in reach at the bottom.
  // Not on the contact screen: there it would cover the fields while typing.
  const stickyNext = needsNext && !last;
  // On its own page the planner is the page: it starts under the header and fills the screen.
  const page = headingLevel === "h1";

  // Each answer is one row and one button: tapping it goes back to that question.
  const summaryRows = (
    <ul>
      {summary.map((row) => (
        <li key={row.key} className="border-b border-line">
          <button
            type="button"
            onClick={() => goTo(row.at)}
            className="grid min-h-9 w-full grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-x-3 py-1 text-left font-sans text-[13px] leading-snug hover:bg-paper/60 lg:min-h-0 lg:py-[3px]"
          >
            <span className="text-muted">{row.label}</span>
            <span className="text-ink">{row.value}</span>
            <span className="text-[12px] text-muted underline underline-offset-4">{ui.change}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="planer" className={cn("scroll-mt-14", page ? "bg-paper" : "bg-karte px-5 py-14 sm:px-8 md:py-20 lg:px-12")} aria-labelledby={`${baseId}-title`}>
      <div className={page ? undefined : "mx-auto max-w-[70rem]"}>
        {page ? (
          <Heading id={`${baseId}-title`} className="sr-only">
            {content.title} {content.titleEmphasis}
          </Heading>
        ) : (
          <div className="mx-auto max-w-2xl text-center">
            <p className="type-eyebrow text-gold">{content.eyebrow}</p>
            <Heading id={`${baseId}-title`} className="mt-4 font-serif text-[24px] md:text-[32px] xl:text-[42px] leading-[1.15] font-medium text-ink">
              {content.title} {content.titleEmphasis ? <em>{content.titleEmphasis}</em> : null}
            </Heading>
            <p className="mt-4 font-sans text-[16px] leading-[1.75] font-light text-ink/85">{content.intro}</p>
          </div>
        )}

        {/* One question fills one screen: the form is as high as the window under the header, and
            the answers share whatever height the heading and the button leave. */}
        <form
          ref={formRef}
          onSubmit={submit}
          noValidate
          className={cn("relative flex flex-col bg-paper", page ? "min-h-[calc(100svh-var(--header-space))]" : "mt-10 min-h-[calc(100svh-3.5rem)] md:mt-14")}
        >
          {/* Honeypot for bots; hidden from people and screen readers. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {status === "done" ? (
            <div className="my-auto px-6 py-16 text-center sm:px-10">
              <div aria-hidden="true" className="mx-auto mb-7 h-px w-14 bg-messing" />
              <h3 ref={screenHeading} tabIndex={-1} className="font-serif text-[24px] md:text-[32px] xl:text-[42px] leading-tight font-medium text-ink outline-none">
                {content.done.title.replace("{name}", contact.name.trim().split(/\s+/)[0] ?? "")}
              </h3>
              <p className="mx-auto mt-4 max-w-md font-sans text-[16px] leading-[1.7] font-light text-ink/85">{content.done.text}</p>
              {content.done.linkHref ? (
                <LocaleLink href={content.done.linkHref} className="btn-quiet mt-8">
                  {content.done.linkLabel}
                </LocaleLink>
              ) : null}
            </div>
          ) : (
            <>
              {/* Back + thin progress bar. The line and the answers below share one width (64rem),
                  so no question is narrower than the line above it. */}
              <div className="shrink-0 px-5 pt-1 sm:px-10 sm:pt-3">
              <div className="mx-auto w-full max-w-[64rem]">
              <div className="flex min-h-11 items-center justify-between">
                {index > 0 ? (
                  <button type="button" onClick={() => goTo(index - 1)} className="inline-flex min-h-10 items-center gap-2 font-sans text-[14px] text-ink hover:opacity-70">
                    <span aria-hidden="true">←</span> {ui.back}
                  </button>
                ) : (
                  <span />
                )}
                <p className="font-sans text-[12px] tracking-[0.16em] text-muted uppercase">
                  {ui.progress.replace("{n}", String(index + 1)).replace("{total}", String(screens.length))}
                </p>
              </div>
              <div
                className="mt-1 h-0.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={screens.length}
                aria-valuenow={index + 1}
                aria-label={ui.progress.replace("{n}", String(index + 1)).replace("{total}", String(screens.length))}
              >
                <div className="h-full bg-messing transition-[width] duration-500" style={{ width: `${((index + 1) / screens.length) * 100}%` }} />
              </div>
              </div>
              </div>

              <div ref={stageRef} className="flex min-h-0 flex-1 flex-col">
              <div key={screenKey(screen)} data-direction={direction} data-leaving={leaving ? "" : undefined} className="planner-screen flex min-h-0 flex-1 flex-col px-5 pt-5 pb-4 sm:px-10 sm:pt-6 sm:pb-5">
                <div className="mx-auto max-w-3xl shrink-0 text-center">
                  <h3 ref={screenHeading} tabIndex={-1} className="font-serif text-[24px] leading-[1.15] font-medium text-ink outline-none md:text-[32px]">
                    {heading}
                  </h3>
                  {hint ? <p className="mt-1.5 font-sans text-[14px] leading-snug text-muted">{hint}</p> : null}
                </div>

                <div className="mx-auto mt-4 flex min-h-0 w-full max-w-[64rem] flex-1 flex-col sm:mt-6">
                  {screen.kind === "group" ? (
                    <>
                      <PlannerChoices
                        group={screen.group}
                        selected={selection[screen.group.group] ?? []}
                        onChoose={(option) => choose(screen.group, option)}
                        labelledBy={`${baseId}-screen`}
                        // The first question is already in the page: it waits until it is near on
                        // the homepage, and shows at once without a fade. Later ones are on screen.
                        first={index === 0}
                        lazy={index === 0 && headingLevel === "h2"}
                      />
                      {screen.group.options.some((option) => option.freeText && (selection[screen.group.group] ?? []).includes(option.value)) ? (
                        <div className="mt-3 w-full shrink-0">
                          <label htmlFor={`${baseId}-other`} className="sr-only">
                            {screen.group.placeholder ?? screen.group.label}
                          </label>
                          <input
                            id={`${baseId}-other`}
                            type="text"
                            placeholder={screen.group.placeholder}
                            value={screen.group.group === "form" ? notes.form : notes.style}
                            onChange={(event) => {
                              const value = event.target.value;
                              setNotes((current) => ({ ...current, [screen.group.group === "form" ? "form" : "style"]: value }));
                            }}
                            className="form-field text-center"
                          />
                        </div>
                      ) : null}
                      {screen.group.group === "appliances" && wishes ? (
                        <div className="mt-2 w-full shrink-0 sm:mt-6">
                          <label htmlFor={`${baseId}-wishes`} className="block text-center font-serif text-[22px] text-ink max-sm:sr-only">
                            {wishes.label}
                          </label>
                          <textarea
                            id={`${baseId}-wishes`}
                            // One line that grows with the text, so the question stays on one screen.
                            rows={1}
                            placeholder={wishes.placeholder}
                            value={notes.wishes}
                            onChange={(event) => {
                              const value = event.target.value;
                              setNotes((current) => ({ ...current, wishes: value }));
                            }}
                            className="form-field max-h-32 resize-y [field-sizing:content]"
                          />
                        </div>
                      ) : null}
                    </>
                  ) : null}

                  {screen.kind === "budget" ? (
                    // The price slider of BEER's planner design: label, the figure in large type, the
                    // slider with its two ends, and "Keine Angabe".
                    <div className="w-full bg-karte px-5 pt-6 pb-5 sm:px-7 sm:pt-7 sm:pb-[22px]">
                      <p id={`${baseId}-budget`} className="font-sans text-[12px] tracking-[2px] text-bronze uppercase">
                        {ui.budgetLabel}
                      </p>
                      <p className="mt-3.5 font-serif text-[30px] leading-[1.15] text-ink sm:text-[34px]" aria-live="polite">
                        {budgetChoice === "none" ? ui.noAnswer : budgetText}
                      </p>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={budgetPos}
                        onChange={(event) => setBudget(Number(event.target.value))}
                        aria-labelledby={`${baseId}-budget`}
                        aria-valuetext={budgetText}
                        className="mt-[18px] block h-6 w-full cursor-pointer accent-bronze"
                      />
                      <div className="mt-2 flex justify-between font-sans text-[12px] text-muted tabular-nums">
                        <span>{euros(content.budget.min)} €</span>
                        <span>{euros(content.budget.max)} € +</span>
                      </div>
                      <button
                        type="button"
                        aria-pressed={budgetChoice === "none"}
                        onClick={toggleNoBudget}
                        className={cn(
                          "mt-[18px] rounded-full border px-[18px] py-[9px] font-sans text-[13px] text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                          budgetChoice === "none" ? "border-ink bg-karte ring-1 ring-ink ring-inset" : "border-line bg-paper hover:border-ink/40",
                        )}
                      >
                        {ui.noAnswer}
                      </button>
                    </div>
                  ) : null}

                  {screen.kind === "plan" ? (
                    <div className="w-full text-center">
                      <label
                        htmlFor={`${baseId}-plan`}
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(event) => {
                          event.preventDefault();
                          setDragging(false);
                          pickPlan(event.dataTransfer.files[0]);
                        }}
                        className={cn(
                          "flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-6 py-8 transition-colors focus-within:border-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink",
                          dragging ? "border-ink bg-karte" : "border-ink/35 hover:border-ink",
                        )}
                      >
                        <input
                          id={`${baseId}-plan`}
                          type="file"
                          accept={PLAN_ACCEPT}
                          className="sr-only"
                          onChange={(event) => {
                            pickPlan(event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                        <span className="font-sans text-[16px] break-all text-ink">{plan ? plan.name : ui.planDrop}</span>
                        <span className="form-label">{plan ? formatSize(plan.size, locale) : ui.planFormats}</span>
                      </label>
                      {plan ? (
                        <button type="button" onClick={() => setPlan(null)} className="mt-3 min-h-10 font-sans text-[14px] text-muted underline underline-offset-4 hover:text-ink">
                          {ui.planRemove}
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  {screen.kind === "contact" ? (
                    // Wide screens: the answers on the left, the fields on the right, both in view.
                    // Narrow screens: the answers fold away, so the fields come first.
                    <div className="grid w-full gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
                      <details className="bg-karte px-5 py-1 lg:hidden">
                        <summary className="type-eyebrow flex min-h-11 cursor-pointer items-center justify-between text-gold">
                          {ui.summary}
                          <span aria-hidden="true" className="font-sans text-[18px] leading-none">+</span>
                        </summary>
                        <div className="pb-3">{summaryRows}</div>
                      </details>
                      <div className="hidden self-start bg-karte px-6 py-4 lg:block">
                        <p className="type-eyebrow mb-2 text-gold">{ui.summary}</p>
                        {summaryRows}
                      </div>

                      <div>
                        <div className="grid gap-x-7 gap-y-3 sm:grid-cols-2">
                          {(["name", "email", "phone", "place"] as const).map((field) => (
                            <PlannerField
                              key={field}
                              id={`${baseId}-${field}`}
                              label={ui[field]}
                              required={field !== "place"}
                              requiredLabel={ui.required}
                              type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                              autoComplete={field === "name" ? "name" : field === "email" ? "email" : field === "phone" ? "tel" : "postal-code"}
                              value={contact[field]}
                              onChange={(value) => {
                                markStart();
                                setContact((current) => ({ ...current, [field]: value }));
                              }}
                            />
                          ))}
                        </div>
                        <div className="mt-3">
                          <label htmlFor={`${baseId}-message`} className="form-label">
                            {ui.message}
                          </label>
                          <textarea
                            id={`${baseId}-message`}
                            rows={1}
                            value={contact.message}
                            onChange={(event) => setContact((current) => ({ ...current, message: event.target.value }))}
                            className="form-field max-h-32 resize-y [field-sizing:content]"
                          />
                        </div>
                        <label htmlFor={`${baseId}-newsletter`} className="mt-3 flex gap-3 font-sans text-[13px] leading-5 text-muted">
                          <input
                            id={`${baseId}-newsletter`}
                            type="checkbox"
                            checked={newsletter}
                            onChange={(event) => setNewsletter(event.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#1d1d1b]"
                          />
                          <span>{NEWSLETTER_CONSENT[locale]} {ui.newsletterOptional}</span>
                        </label>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div
                  className={cn(
                    "shrink-0 pt-3 sm:pt-5",
                    stickyNext && "sticky bottom-0 z-10 -mx-5 border-t border-line bg-paper px-5 pb-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0",
                  )}
                >
                  <p role="alert" className="mb-2 text-center font-sans text-[14px] text-destructive empty:hidden">
                    {error}
                  </p>

                  {needsNext ? (
                    <div className="flex justify-center">
                      <button
                        type="submit"
                        aria-disabled={!answered(screen)}
                        disabled={status === "sending"}
                        className={cn("pill pill-primary inline-flex items-center justify-center gap-2.5", stickyNext && "w-full sm:w-auto", !answered(screen) && "opacity-40")}
                      >
                        {last ? (
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[18px] w-[18px] shrink-0">
                            <rect x="3.5" y="5.5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.4" />
                            <path d="M3.5 9.75H20.5M8 3.5V6.5M16 3.5V6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                            <path d="M8.25 13.25L10.6 15.6L15.5 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                        <span>{last ? (status === "sending" ? ui.sending : ui.submit) : screen.kind === "plan" && !plan ? ui.skip : ui.next}</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              </div>
            </>
          )}
          <span id={`${baseId}-screen`} className="sr-only">
            {heading}
          </span>
        </form>
      </div>
    </section>
  );
}

function PlannerChoices({
  group,
  selected,
  onChoose,
  labelledBy,
  first,
  lazy,
}: {
  group: PlannerGroup;
  selected: string[];
  onChoose: (option: PlannerOption) => void;
  labelledBy: string;
  first: boolean;
  lazy: boolean;
}) {
  const { kind, multi } = PLANNER_GROUPS[group.group];
  const count = group.options.length;

  const items = group.options.map((option) => {
    const on = selected.includes(option.value);
    const tile = cn(
      "flex h-full w-full border text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      on ? "border-ink bg-karte ring-1 ring-ink ring-inset" : "border-line bg-paper hover:border-ink/40",
    );
    const state = multi ? { "aria-pressed": on } : { role: "radio", "aria-checked": on };
    return (
      <li key={option.value} role={multi ? undefined : "none"} className="min-h-0">
        <button
          type="button"
          {...state}
          onClick={() => onChoose(option)}
          className={cn(tile, kind === "chips" ? "min-h-10 items-center justify-center px-2 py-1.5 sm:min-h-12 sm:px-4 sm:py-2" : "flex-col")}
        >
          {kind === "images" ? (
            <>
              <span className="relative block min-h-0 w-full flex-1 overflow-hidden bg-karte">
                {option.image ? <PlannerPhoto image={option.image} fade={!first} lazy={lazy} /> : null}
              </span>
              <span className="planner-label">
                <span className="line-clamp-2 font-serif text-[15px] leading-[1.15] font-medium text-ink sm:text-[17px]">{option.label}</span>
                {option.subtitle ? <span className="planner-sub font-sans text-[12px] leading-[1.35] font-light text-muted">{option.subtitle}</span> : null}
              </span>
            </>
          ) : kind === "icons" ? (
            <>
              <span className="relative block min-h-0 w-full flex-1">
                {option.image ? (
                  // Icons ship at 2× with deliberate whitespace: show them whole, never cropped,
                  // and never larger than drawn.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={option.image.src}
                    alt=""
                    width={Math.round((option.iconSize ?? 120) * SKETCH_SCALE)}
                    height={Math.round((option.iconSize ?? 120) * SKETCH_SCALE)}
                    loading={lazy ? "lazy" : "eager"}
                    decoding="async"
                    className="absolute inset-0 m-auto h-full w-full object-contain p-1"
                    style={{ maxWidth: Math.round((option.iconSize ?? 120) * SKETCH_SCALE), maxHeight: Math.round((option.iconSize ?? 120) * SKETCH_SCALE) }}
                  />
                ) : null}
              </span>
              <span className="planner-label">
                <span className="line-clamp-2 font-serif text-[15px] leading-[1.15] font-medium text-ink sm:text-[17px]">{option.label}</span>
                {option.subtitle ? <span className="planner-sub font-sans text-[12px] leading-[1.35] font-light text-muted">{option.subtitle}</span> : null}
              </span>
            </>
          ) : (
            <span className="font-serif text-[15px] leading-[1.15] font-medium text-ink sm:text-[17px]">{option.label}</span>
          )}
        </button>
      </li>
    );
  });

  if (kind === "chips") {
    return (
      <ul role={multi ? "group" : "radiogroup"} aria-labelledby={labelledBy} className="mx-auto grid w-full grid-cols-2 gap-1 sm:auto-rows-fr sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {items}
      </ul>
    );
  }

  // Columns and rows per answer count, so the grid can share out the height that is left:
  // phones stack in two columns, wider screens use up to two rows, like SieMatic's three-up grid.
  const small = count <= 3 ? { cols: Math.max(count, 1), rows: 1 } : { cols: 2, rows: Math.ceil(count / 2) };
  const perRow = count <= 4 ? Math.max(count, 1) : count <= 6 ? 3 : 4;
  const large = { cols: perRow, rows: Math.ceil(count / perRow) };
  const grid = { "--cols-s": small.cols, "--rows-s": small.rows, "--cols-l": large.cols, "--rows-l": large.rows } as CSSProperties;

  return (
    <div className="planner-fit" data-kind={kind} style={grid}>
      <ul role={multi ? "group" : "radiogroup"} aria-labelledby={labelledBy} className="planner-grid">
        {items}
      </ul>
    </div>
  );
}

/** A photo that fades in when it arrives; one already loaded (preloaded, cached) just shows. */
function PlannerPhoto({ image, fade, lazy }: { image: NonNullable<PlannerOption["image"]>; fade: boolean; lazy: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? PHOTO_SIZES : undefined}
      alt=""
      decoding="async"
      loading={lazy ? "lazy" : "eager"}
      fetchPriority={lazy ? "auto" : "high"}
      // Marked on the element itself, so twenty tiles do not re-render for one fade.
      ref={(node) => {
        if (node?.complete && node.naturalWidth) node.dataset.loaded = "";
      }}
      onLoad={(event) => {
        event.currentTarget.dataset.loaded = "";
      }}
      className={cn("absolute inset-0 h-full w-full object-cover", fade && "planner-photo")}
    />
  );
}

function PlannerField({
  id,
  label,
  required,
  requiredLabel,
  type,
  autoComplete,
  value,
  onChange,
}: {
  id: string;
  label: string;
  required: boolean;
  requiredLabel: string;
  type: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label}
        {required ? (
          <>
            <span aria-hidden="true"> *</span>
            <span className="sr-only"> ({requiredLabel})</span>
          </>
        ) : null}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        aria-required={required}
        placeholder={fieldHint(autoComplete, useLocale())}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="form-field"
      />
    </div>
  );
}
