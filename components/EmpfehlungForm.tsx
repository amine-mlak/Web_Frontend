"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import LocaleLink from "@/components/LocaleLink";
import { pushDataLayer, track } from "@/lib/analytics";
import { conversionContext } from "@/lib/conversion";
import { fieldHint } from "@/lib/field-hints";
import { REFERRAL, REFERRAL_SENDING, validateReferral, type ReferralError, type ReferralField } from "@/lib/referral";

const UI = {
  required: "Pflichtfeld",
  sending: "Wird gesendet …",
  errors: {
    invalid_first_name: "Bitte geben Sie Ihren Vornamen an.",
    invalid_last_name: "Bitte geben Sie Ihren Nachnamen an.",
    invalid_email: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    missing_consent: "Bitte stimmen Sie der Verwendung Ihrer Angaben zu.",
    rate_limited: "Zu viele Versuche. Bitte versuchen Sie es in ein paar Minuten noch einmal.",
    send: "Das hat leider nicht geklappt. Bitte versuchen Sie es später noch einmal oder rufen Sie uns an.",
  } satisfies Record<ReferralError | "rate_limited" | "send", string>,
  // Shown only while REFERRAL_SENDING is off.
  off: "Vorschau: Das Formular ist noch nicht freigeschaltet. Es wurde nichts gesendet.",
  // Shown after a sent form; BEER sends the referral link (step 01 of the old page).
  done: "Vielen Dank – wir melden uns mit Ihrem Empfehlungslink.",
} as const;

const meta = (extra?: Record<string, string>) => ({ form: "empfehlung", ...extra });

async function fetchChallenge() {
  const response = await fetch("/api/lead/challenge", { method: "GET", credentials: "same-origin", cache: "no-store" });
  if (!response.ok) return "";
  const data: unknown = await response.json().catch(() => null);
  return data && typeof data === "object" && "challenge" in data && typeof data.challenge === "string" ? data.challenge : "";
}

/**
 * The form of the old Microsoft Forms page "BEER - Empfehlen": first name, last name, email and
 * the consent. Sends to /api/empfehlung only when REFERRAL_SENDING (lib/referral.ts) is on.
 */
export default function EmpfehlungForm() {
  const baseId = useId();
  const challenge = useRef<Promise<{ token: string; at: number }> | null>(null);
  const started = useRef(false);
  const [fields, setFields] = useState({ firstName: "", lastName: "", email: "" });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "off">("idle");
  const [error, setError] = useState<{ field?: ReferralField; text: string } | null>(null);
  const copy = REFERRAL.form;

  useEffect(() => {
    track("form_view", meta());
  }, []);

  function begin() {
    if (REFERRAL_SENDING && !challenge.current) {
      challenge.current = fetchChallenge().then((token) => ({ token, at: Date.now() }));
    }
    if (!started.current) {
      started.current = true;
      track("form_start", meta());
    }
  }

  function set(field: "firstName" | "lastName" | "email", value: string) {
    begin();
    setFields((current) => ({ ...current, [field]: value }));
    if (error?.field === field) setError(null);
    if (status === "off") setStatus("idle");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { first_name: fields.firstName, last_name: fields.lastName, email: fields.email, consent };
    const valid = validateReferral(input);
    if (!valid.ok) {
      setError({ field: valid.field, text: UI.errors[valid.reason] });
      track("form_error", meta({ reason: valid.reason }));
      document.getElementById(`${baseId}-${valid.field}`)?.focus();
      return;
    }
    setError(null);
    if (!REFERRAL_SENDING) {
      setStatus("off");
      return;
    }

    setStatus("sending");
    track("form_attempt", meta());
    try {
      begin();
      const pending = challenge.current!;
      challenge.current = null;
      const { token, at } = await pending;
      const wait = 1600 - (Date.now() - at);
      if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
      const context = conversionContext();
      const response = await fetch("/api/empfehlung", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...input, challenge: token, company_website: String(form.get("company_website") ?? ""), ...context }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const ok = response.ok && payload && typeof payload === "object" && "ok" in payload && payload.ok === true;
      if (!ok) {
        const reason = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string" ? payload.error : "";
        const text = reason in UI.errors ? UI.errors[reason as keyof typeof UI.errors] : response.status === 429 ? UI.errors.rate_limited : UI.errors.send;
        setError({ text });
        setStatus("idle");
        track("form_error", meta({ reason: reason || `status_${response.status}` }));
        return;
      }
      track("form_submit", meta());
      pushDataLayer({ event: "referral_signup", event_id: context.event_id, form: "empfehlung" });
      setStatus("done");
    } catch {
      setStatus("idle");
      setError({ text: UI.errors.send });
      track("form_error", meta({ reason: "network" }));
    }
  }

  if (status === "done") {
    return (
      <p role="status" className="font-serif text-[24px] leading-snug text-ink">
        {UI.done}
      </p>
    );
  }

  const invalid = (field: ReferralField) => (error?.field === field ? true : undefined);
  const input = (field: "firstName" | "lastName" | "email", label: string, type: string, autoComplete: string) => (
    <div>
      <label htmlFor={`${baseId}-${field}`} className="form-label">
        {label}
        <span aria-hidden="true"> *</span>
        <span className="sr-only"> ({UI.required})</span>
      </label>
      <input
        id={`${baseId}-${field}`}
        type={type}
        autoComplete={autoComplete}
        required
        aria-required
        aria-invalid={invalid(field)}
        placeholder={fieldHint(autoComplete, "de")}
        value={fields[field]}
        onChange={(event) => set(field, event.target.value)}
        className="form-field aria-[invalid=true]:border-destructive"
      />
    </div>
  );

  return (
    <form onSubmit={submit} onFocus={begin} noValidate className="relative" aria-describedby={`${baseId}-error`}>
      {/* Honeypot for bots; hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-x-7 gap-y-4 sm:grid-cols-2">
        {input("firstName", copy.firstName, "text", "given-name")}
        {input("lastName", copy.lastName, "text", "family-name")}
        <div className="sm:col-span-2">{input("email", copy.email, "email", "email")}</div>
      </div>

      <p className="mt-8 font-sans text-[13px] leading-5 text-muted">
        {copy.privacy[0]}{" "}
        <LocaleLink href="/datenschutz" className="underline underline-offset-4 hover:text-ink">
          {copy.privacy[1]}
        </LocaleLink>{" "}
        {copy.privacy[2]}
      </p>
      <label htmlFor={`${baseId}-consent`} className="mt-4 flex items-center gap-3 font-sans text-[14px] leading-5 text-ink">
        <input
          id={`${baseId}-consent`}
          type="checkbox"
          required
          aria-invalid={invalid("consent")}
          checked={consent}
          onChange={(event) => {
            begin();
            setConsent(event.target.checked);
            if (error?.field === "consent") setError(null);
          }}
          className="h-4 w-4 shrink-0 accent-[#1d1d1b]"
        />
        <span>
          {copy.consent}
          <span aria-hidden="true"> *</span>
          <span className="sr-only"> ({UI.required})</span>
        </span>
      </label>

      <p id={`${baseId}-error`} role="alert" className="mt-5 font-sans text-[14px] text-destructive empty:hidden">
        {error?.text}
      </p>
      <button type="submit" disabled={status === "sending"} className="pill pill-primary mt-5 disabled:opacity-50" data-umami-event="referral_submit">
        {status === "sending" ? UI.sending : copy.submit}
      </button>
      {status === "off" ? (
        <p role="status" className="mt-4 bg-karte px-4 py-3 font-sans text-[14px] leading-6 text-ink">
          {UI.off}
        </p>
      ) : null}
    </form>
  );
}
