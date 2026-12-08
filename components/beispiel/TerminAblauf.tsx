"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

export type Berater = { name: string; photo?: string; photoSrcSet?: string };
export type Vorfreude = { title: string; text: string; href: string; image: string; alt: string };

type Art = "showroom" | "tel";

const ARTEN: Record<Art, { title: string; text: string; meta: string }> = {
  showroom: {
    title: "Küchenplanung im Showroom",
    text: "Sie möchten direkt mit der Küchenplanung starten? Vereinbaren Sie hier Ihren kostenlosen und unverbindlichen Planungstermin in unserem Showroom.",
    meta: "2 Stunden · BEER Küchen.Manufaktur, Wolfersdorf",
  },
  tel: {
    title: "Telefonische Erstberatung für Ihre Traumküche",
    text: "Sie haben Interesse an einer individuellen Küche aus der BEER Küchenmanufaktur, haben jedoch vorab noch einige Fragen? Gerne rufen wir Sie zu Ihrem Wunschtermin an.",
    meta: "15 Minuten · am Telefon",
  },
};

/** SAMPLE TIMES per kind of appointment, inside BEER's hours (Mo–Fr 8–12 and 13–18); Saturdays and Sundays closed. */
const ZEITEN: Record<Art, { slots: string[]; sat: string[] }> = {
  showroom: { slots: ["08:00", "10:00", "13:30", "15:30"], sat: [] },
  tel: { slots: ["08:00", "08:30", "09:00", "10:00", "11:00", "13:00", "14:00", "15:30", "16:30"], sat: [] },
};

/** Which sample times show as taken: the template's own rule, so the calendar looks the same. */
function belegt(day: Date, index: number, berater: number | null) {
  const seed = day.getDate() * 7 + day.getMonth() * 3 + index * 5 + (berater === null ? 0 : (berater + 1) * 2);
  return seed % (berater === null ? 6 : 4) === 0;
}

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const eyebrow = "font-sans text-[11px] uppercase tracking-[3px] text-bronze";
const pill = "inline-block cursor-pointer rounded-full px-[38px] py-[13px] font-sans text-[14px] transition-colors";
const kursiv = { fontStyle: "italic" } as const;

const langesDatum = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const monatsName = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });

function endZeit(start: string, minutes: number) {
  const [hours, mins] = start.split(":").map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * The booking of BEER's template in its five steps: kind of appointment, adviser, day and time,
 * contact details, confirmation. EXAMPLE ONLY: the days and times are sample values and nothing
 * is sent anywhere; the last step shows what a visitor would see after a real booking.
 */
export default function TerminAblauf({
  berater,
  vorfreude,
  showroomFoto,
}: {
  berater: Berater[];
  vorfreude: Vorfreude[];
  showroomFoto?: { src: string; alt: string };
}) {
  const [schritt, setSchritt] = useState(1);
  const [art, setArt] = useState<Art | null>(null);
  // null: "whoever has time first".
  const [wer, setWer] = useState<string | null>(null);
  const [tag, setTag] = useState<Date | null>(null);
  const [zeit, setZeit] = useState<string | null>(null);
  // The calendar opens on the month of the first day that can be booked (tomorrow, or Monday).
  const [start] = useState(() => {
    const first = new Date();
    first.setHours(0, 0, 0, 0);
    first.setDate(first.getDate() + 1);
    if (first.getDay() === 0) first.setDate(first.getDate() + 1);
    return { year: first.getFullYear(), month: first.getMonth() };
  });
  const [monat, setMonat] = useState(start);
  const [kontakt, setKontakt] = useState({ name: "", email: "", tel: "", notiz: "" });
  const [fehler, setFehler] = useState("");

  const heute = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  // The month as weeks that begin on Monday; days of other months stay empty.
  const tage = useMemo(() => {
    const first = new Date(monat.year, monat.month, 1);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(monat.year, monat.month + 1, 0).getDate();
    return [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, day) => new Date(monat.year, monat.month, day + 1))];
  }, [monat]);

  const beraterIndex = wer === null ? null : Math.max(0, berater.findIndex((item) => item.name === wer));
  const zeitenAm = (day: Date) => {
    const typ = ZEITEN[art ?? "showroom"];
    return day.getDay() === 6 ? typ.sat : day.getDay() === 0 ? [] : typ.slots;
  };
  const frei = (day: Date) => day > heute && zeitenAm(day).some((_, index) => !belegt(day, index, beraterIndex));
  const amAnfang = monat.year === start.year && monat.month === start.month;
  const person = berater.find((item) => item.name === wer);
  const wann = tag && zeit ? `${langesDatum.format(tag)}, ${zeit} Uhr` : "";
  const go = (next: number) => {
    setSchritt(next);
    window.scrollTo({ top: 0 });
  };

  const buchen = (event: FormEvent) => {
    event.preventDefault();
    if (!kontakt.name.trim() || !/^\S+@\S+\.\S+$/.test(kontakt.email.trim()) || !kontakt.tel.trim()) {
      setFehler("Bitte Name, eine gültige E-Mail-Adresse und Telefonnummer angeben.");
      return;
    }
    setFehler("");
    // Example: nothing is sent. A real booking would be entered into the team's calendar here.
    go(5);
  };

  const gewaehlt = (aendern?: boolean) => (
    <div className="border border-[#E5E1DA] bg-karte px-6 py-7 md:px-7">
      <p className={eyebrow}>Ihr ausgewählter Termin</p>
      <p className="mt-3.5 font-serif text-[22px] font-medium leading-[1.3] text-ink md:text-[25px]">{wann}</p>
      <p className="mt-4 flex items-center gap-3 font-sans text-[14px] text-[#4A4A46]">
        {person?.photo ? (
          <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-cream">
            <CmsImage src={person.photo} srcSet={person.photoSrcSet} alt="" fill sizes="36px" className="object-cover" />
          </span>
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center text-bronze" aria-hidden>
            <Kalender />
          </span>
        )}
        {person?.name ?? "Wer zuerst Zeit hat"}
      </p>
      <p className="mt-2.5 flex items-center gap-3 font-sans text-[14px] text-[#4A4A46]">
        <span className="flex size-9 shrink-0 items-center justify-center text-bronze" aria-hidden>
          <Haus />
        </span>
        {art ? ARTEN[art].title : ""}
      </p>
      {aendern ? (
        <button type="button" onClick={() => go(3)} className="mt-4 cursor-pointer border-b border-ink pb-0.5 font-sans text-[14px] text-ink">
          Ändern
        </button>
      ) : null}
    </div>
  );

  if (schritt === 5 && art && tag && zeit) {
    return (
      <Bestaetigung
        art={art}
        datum={langesDatum.format(tag)}
        zeit={art === "tel" ? `${zeit} Uhr` : `${zeit} – ${endZeit(zeit, 120)} Uhr`}
        person={person}
        tel={kontakt.tel}
        vorfreude={vorfreude}
        showroomFoto={showroomFoto}
      />
    );
  }

  return (
    <div className="px-5 pt-12 pb-24 md:px-12 md:pt-[90px] md:pb-[130px]">
      <div className="mx-auto max-w-[1024px]">
        {/* Fortschritt */}
        <div className="mx-auto max-w-[944px]">
          <p className="mb-4 text-right font-sans text-[10px] uppercase tracking-[3px] text-[#4A4A46]">Schritt {schritt} von 5</p>
          <div className="h-px bg-[#E0DAD0]" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={schritt} aria-label="Fortschritt der Buchung">
            <div className="-mt-px h-0.5 bg-messing transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${schritt * 20}%` }} />
          </div>
        </div>

        {schritt > 1 ? (
          <button type="button" onClick={() => go(schritt - 1)} className="mt-9 flex cursor-pointer items-center gap-2.5 font-sans text-[14px] text-[#4A4A46] hover:text-ink">
            <span aria-hidden>‹</span> Zurück
          </button>
        ) : null}

        {/* Schritt 1: Art des Termins */}
        {schritt === 1 ? (
          <div className="mt-14 text-center">
            <h1 className="font-serif text-[40px] font-medium leading-[1.1] text-ink md:text-[56px]">
              Termin <em style={kursiv}>buchen.</em>
            </h1>
            <p className="mt-5 font-sans text-[16px] font-light text-[#4A4A46]">Kostenlos und unverbindlich, direkt im Kalender unseres Teams.</p>
            <div className="mt-12 grid gap-6 text-left md:grid-cols-2 md:gap-12" role="radiogroup" aria-label="Art des Termins">
              {(Object.keys(ARTEN) as Art[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={art === key}
                  onClick={() => setArt(key)}
                  className={cn(
                    "flex cursor-pointer flex-col border-2 px-7 py-9 text-left transition-colors md:px-10 md:py-11",
                    art === key ? "border-messing bg-karte" : "border-[#E8E2DA] hover:border-[#D2C7B6]",
                  )}
                >
                  <span className="font-serif text-[26px] font-medium leading-[1.25] text-ink md:text-[30px]">{ARTEN[key].title}</span>
                  <span className="mt-5 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">{ARTEN[key].text}</span>
                  <span className={`${eyebrow} mt-auto pt-10 leading-[1.8]`}>{ARTEN[key].meta}</span>
                </button>
              ))}
            </div>
            <Weiter disabled={!art} onClick={() => go(2)} />
            <p className="mt-12 font-sans text-[15px] font-light text-[#4A4A46]">
              Lieber telefonisch vereinbaren?{" "}
              <a href="tel:+498168909910" className="border-b border-ink pb-px !text-ink">
                08168 909910
              </a>
            </p>
          </div>
        ) : null}

        {/* Schritt 2: Berater */}
        {schritt === 2 ? (
          <div className="mt-10 text-center">
            <h1 className="font-serif text-[32px] font-medium leading-[1.15] text-ink md:text-[42px]">
              Wer darf Sie <em style={kursiv}>persönlich beraten?</em>
            </h1>
            <p className="mt-4 font-sans text-[16px] font-light text-[#4A4A46]">
              Vielleicht kennen Sie schon jemanden aus unserem Team – oder Sie nehmen einfach den nächsten freien Termin.
            </p>
            <div role="radiogroup" aria-label="Berater">
              <button
                type="button"
                role="radio"
                aria-checked={wer === null}
                onClick={() => setWer(null)}
                className={cn(
                  "mt-11 flex w-full cursor-pointer items-center gap-6 border-2 px-6 py-6 text-left transition-colors md:px-9",
                  wer === null ? "border-messing bg-karte" : "border-[#E8E2DA] hover:border-[#D2C7B6]",
                )}
              >
                <span className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#E5DDD0] text-bronze" aria-hidden>
                  <Kalender />
                </span>
                <span>
                  <span className="block font-serif text-[22px] font-medium text-ink md:text-[26px]">Ganz egal – wer zuerst Zeit hat</span>
                  <span className="mt-1.5 block font-sans text-[14px] font-light text-[#4A4A46]">
                    Sie sehen alle freien Termine unseres Teams und kommen so am schnellsten zu Ihrer Beratung.
                  </span>
                </span>
              </button>
              <div className="mt-11 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                {berater.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    role="radio"
                    aria-checked={wer === item.name}
                    onClick={() => setWer(item.name)}
                    className="group flex cursor-pointer flex-col items-center"
                  >
                    <span
                      className={cn(
                        "relative size-[120px] overflow-hidden rounded-full bg-cream outline-2 outline-offset-4 transition-[outline-color] md:size-[150px]",
                        wer === item.name ? "outline-messing" : "outline-transparent group-hover:outline-[#E0D6C6]",
                      )}
                    >
                      {item.photo ? <CmsImage src={item.photo} srcSet={item.photoSrcSet} alt="" fill sizes="150px" className="object-cover" /> : null}
                    </span>
                    <span className={`${eyebrow} mt-7`}>Küchendesign</span>
                    <span className="mt-3 font-serif text-[22px] font-medium text-ink md:text-[26px]">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <Weiter onClick={() => go(3)} />
          </div>
        ) : null}

        {/* Schritt 3: Tag und Uhrzeit */}
        {schritt === 3 ? (
          <div className="mt-10">
            <Titel nr={3}>Wann passt es Ihnen?</Titel>
            <p className="mt-3 font-sans text-[16px] font-light text-[#4A4A46]">
              Tage mit freien Terminen sind hervorgehoben. Wählen Sie erst den Tag, dann die Uhrzeit.
            </p>
            <div className="mt-11 grid gap-12 min-[861px]:grid-cols-2 min-[861px]:gap-20">
              <div>
                <div className="flex items-center justify-between">
                  <RundKnopf
                    label="Voriger Monat"
                    disabled={amAnfang}
                    onClick={() => setMonat(({ year, month }) => (month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }))}
                  >
                    ‹
                  </RundKnopf>
                  <p className="font-serif text-[26px] font-medium text-ink md:text-[30px]" aria-live="polite">
                    {monatsName.format(new Date(monat.year, monat.month, 1))}
                  </p>
                  <RundKnopf
                    label="Nächster Monat"
                    onClick={() => setMonat(({ year, month }) => (month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }))}
                  >
                    ›
                  </RundKnopf>
                </div>
                <div className="mt-6 grid grid-cols-7 gap-1.5 text-center md:gap-2">
                  {WOCHENTAGE.map((name) => (
                    <span key={name} className="pb-2 font-sans text-[10px] uppercase tracking-[2.5px] text-[#4A4A46]">
                      {name}
                    </span>
                  ))}
                  {tage.map((day, index) => {
                    if (!day) return <span key={`leer-${index}`} />;
                    const offen = frei(day);
                    const an = tag?.getTime() === day.getTime();
                    return (
                      <button
                        key={day.getTime()}
                        type="button"
                        disabled={!offen}
                        aria-pressed={an}
                        aria-label={langesDatum.format(day)}
                        onClick={() => {
                          setTag(day);
                          setZeit(null);
                        }}
                        className={cn(
                          "mx-auto flex aspect-square w-full max-w-[60px] items-center justify-center rounded-full font-sans text-[14px]",
                          an ? "bg-ink text-paper" : offen ? "cursor-pointer bg-cream text-ink hover:bg-[#E6DAC8]" : "text-[#C9C4BA]",
                        )}
                      >
                        {day.getDate()}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-5 flex items-center gap-2.5 font-sans text-[13px] text-[#8A867E]">
                  <span className="size-2.5 rounded-full bg-cream" aria-hidden /> Verfügbare Tage
                </p>
              </div>

              <div>
                <p className={eyebrow}>Freie Zeiten</p>
                {tag ? (
                  <>
                    <p className="mt-3.5 font-serif text-[26px] font-medium text-ink md:text-[30px]">{langesDatum.format(tag)}</p>
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="Uhrzeit">
                      {zeitenAm(tag).map((t, index) => {
                        const offen = !belegt(tag, index, beraterIndex);
                        return (
                          <button
                            key={t}
                            type="button"
                            disabled={!offen}
                            aria-pressed={zeit === t}
                            onClick={() => setZeit(t)}
                            className={cn(
                              "rounded-full border py-3.5 font-sans text-[15px]",
                              zeit === t
                                ? "border-ink bg-ink text-paper"
                                : offen
                                  ? "cursor-pointer border-[#E0DAD0] bg-white text-ink hover:border-ink"
                                  : "border-[#EEEAE3] text-[#C9C4BA] line-through",
                            )}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-7 font-sans text-[14px] font-light text-[#4A4A46]">
                      {art === "tel"
                        ? "Wir rufen Sie zur gewählten Uhrzeit an – rund 15 Minuten."
                        : "Wir nehmen uns ab der gewählten Uhrzeit zwei Stunden Zeit für Sie."}
                    </p>
                    {zeit ? <div className="mt-8">{gewaehlt()}</div> : null}
                  </>
                ) : (
                  <p className="mt-5 font-sans text-[15px] font-light text-[#4A4A46]">Wählen Sie links einen Tag – die freien Uhrzeiten erscheinen hier.</p>
                )}
              </div>
            </div>
            <div className="text-center">
              <Weiter disabled={!tag || !zeit} onClick={() => go(4)} />
            </div>
          </div>
        ) : null}

        {/* Schritt 4: Kontakt */}
        {schritt === 4 ? (
          <form className="mt-10" onSubmit={buchen} noValidate>
            <Titel nr={4}>Wie erreichen wir Sie?</Titel>
            <p className="mt-3 font-sans text-[16px] font-light text-[#4A4A46]">
              Nur das Nötigste – damit wir Ihren Termin bestätigen und uns gut vorbereiten können.
            </p>
            <div className="mt-10 max-w-[640px]">{gewaehlt(true)}</div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              <Feld label="Vor- und Nachname *" name="name" autoComplete="name" placeholder="Maria Mustermann" value={kontakt.name} onChange={(name) => setKontakt({ ...kontakt, name })} />
              <Feld label="E-Mail *" name="email" type="email" autoComplete="email" placeholder="maria@beispiel.de" value={kontakt.email} onChange={(email) => setKontakt({ ...kontakt, email })} />
              <Feld
                label="Telefon *"
                name="tel"
                type="tel"
                autoComplete="tel"
                placeholder="0171 2345678"
                hint="Nur für kurze Rückfragen zu Ihrem Termin."
                value={kontakt.tel}
                onChange={(tel) => setKontakt({ ...kontakt, tel })}
              />
            </div>
            <label className="mt-9 block font-sans text-[15px] text-ink">
              Möchten Sie uns vorab etwas mitgeben? (optional)
              <textarea
                name="notiz"
                rows={5}
                value={kontakt.notiz}
                onChange={(event) => setKontakt({ ...kontakt, notiz: event.target.value })}
                placeholder="Zum Beispiel: Neubau oder Umbau, ungefähre Raumgröße, Wünsche und Ideen …"
                className="mt-3 block w-full rounded-[10px] border border-[#D9CFC0] bg-white px-5 py-4 font-sans text-[16px] font-light text-ink placeholder:text-[#8A867E] focus:border-ink focus:outline-none"
              />
            </label>
            <div className="mt-12 text-center">
              {fehler ? (
                <p role="alert" className="mb-5 font-sans text-[14px] text-destructive">
                  {fehler}
                </p>
              ) : null}
              <button type="submit" className={`${pill} bg-ink text-[#FBF9F5] hover:bg-black`}>
                Termin buchen
              </button>
              <p className="mx-auto mt-7 max-w-[560px] font-sans text-[13px] font-light leading-[1.9] text-[#4A4A46]">
                Der Termin wird in den Kalender unseres Teams bei Microsoft Bookings eingetragen. Ihre Angaben verwenden wir nur für diesen Termin.{" "}
                <LocaleLink href="/datenschutz" className="border-b border-ink pb-px !text-ink">
                  Datenschutz
                </LocaleLink>
              </p>
            </div>
          </form>
        ) : null}

        {/* Below the steps, so each step opens as in the template. */}
        <p className="mx-auto mt-16 max-w-[944px] border-t border-[#E5E1DA] pt-5 text-center font-sans text-[12px] text-[#A39D92]">
          Beispielseite: Tage und Uhrzeiten sind Beispielwerte. Es wird kein Termin gebucht und nichts gesendet.
        </p>
      </div>
    </div>
  );
}

function Weiter({ disabled, onClick }: { disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(pill, "mt-14", disabled ? "cursor-default bg-[#EDEAE4] text-[#8A867E]" : "bg-ink text-[#FBF9F5] hover:bg-black")}
    >
      Weiter
    </button>
  );
}

function Titel({ nr, children }: { nr: number; children: ReactNode }) {
  return (
    <h1 className="flex items-baseline gap-5 font-serif text-[32px] font-medium leading-[1.15] text-ink md:text-[42px]">
      <span className="text-bronze" aria-hidden>
        {nr}
      </span>
      {children}
    </h1>
  );
}

function RundKnopf({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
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

function Feld({
  label,
  hint,
  value,
  onChange,
  ...input
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <label className="block font-sans text-[15px] text-ink">
      {label}
      <input
        {...input}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-3 block w-full rounded-[10px] border border-[#D9CFC0] bg-white px-5 py-4 font-sans text-[16px] font-light text-ink placeholder:text-[#8A867E] focus:border-ink focus:outline-none"
      />
      {hint ? <span className="mt-2.5 block font-sans text-[13px] font-light text-[#8A867E]">{hint}</span> : null}
    </label>
  );
}

function Bestaetigung({
  art,
  datum,
  zeit,
  person,
  tel,
  vorfreude,
  showroomFoto,
}: {
  art: Art;
  datum: string;
  zeit: string;
  person?: Berater;
  tel: string;
  vorfreude: Vorfreude[];
  showroomFoto?: { src: string; alt: string };
}) {
  const schritte = [
    {
      title: "Bestätigung per E-Mail",
      text: "In wenigen Minuten erhalten Sie eine E-Mail mit allen Details und einem Kalendereintrag. Falls sie nicht ankommt, lohnt ein Blick in den Spam-Ordner.",
    },
    {
      title: "Ein wenig Vorbereitung",
      text: "Bringen Sie gern mit, was Sie haben: Grundriss oder Raummaße, Fotos vom Raum und Bilder von Küchen, die Ihnen gefallen. Nichts davon ist Pflicht.",
    },
    art === "tel"
      ? { title: "Ihr Gespräch mit uns", text: "Wir rufen Sie pünktlich an – rund 15 Minuten für Ihre Fragen, ganz unverbindlich." }
      : {
          title: "Ihr Termin bei uns",
          text: "Wir nehmen uns zwei Stunden Zeit nur für Sie – in Ruhe, bei einer Tasse Kaffee, mitten in unserem Showroom.",
        },
  ];

  return (
    <div>
      <section className="bg-paper px-5 py-20 text-center md:px-12 md:py-[120px]">
        <p className="mx-auto mb-10 max-w-[560px] font-sans text-[13px] text-[#8A867E]">
          Beispielseite: So sähe die Bestätigung aus. Es wurde kein Termin gebucht und nichts gesendet.
        </p>
        <span className="mx-auto flex size-[60px] items-center justify-center rounded-full border border-messing text-bronze" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className={`${eyebrow} mt-9`}>Ihr Termin ist gebucht</p>
        <span className="mx-auto mt-5 block h-px w-14 bg-messing" aria-hidden />
        <h1 className="mt-10 font-serif text-[36px] font-medium leading-[1.15] text-ink md:text-[56px]">
          Vielen Dank – <em style={kursiv}>wir freuen uns auf Sie.</em>
        </h1>
        <p className="mx-auto mt-7 max-w-[520px] font-sans text-[16px] font-light leading-[1.7] text-[#4A4A46]">
          Ihr Wunschtermin ist fest für Sie eingetragen. Die Bestätigung mit allen Details ist bereits auf dem Weg in Ihr E-Mail-Postfach.
        </p>
      </section>

      <section className="bg-[#FCFBF9] px-5 py-20 md:px-12 md:py-[110px]">
        <div className="mx-auto max-w-[1024px]">
          <div className="grid gap-14 min-[861px]:grid-cols-[minmax(0,480fr)_minmax(0,480fr)] min-[861px]:gap-16">
            <div className="self-start bg-nacht px-7 py-10 text-[#FBF9F5] md:px-10 md:py-12">
              <p className="font-sans text-[11px] uppercase tracking-[3px] text-messing">Ihr Termin</p>
              <p className="mt-4 font-serif text-[28px] font-medium leading-[1.2] md:text-[32px]">{ARTEN[art].title}</p>
              <dl className="mt-7">
                <div className="border-t border-white/15 py-6">
                  <dt className="font-sans text-[12px] text-[#B9B4AA]">Datum &amp; Uhrzeit</dt>
                  <dd className="mt-2 font-sans text-[16px]">{datum}</dd>
                  <dd className="mt-1 font-sans text-[15px] font-light text-[#D8D3C9]">{zeit}</dd>
                </div>
                <div className="border-t border-white/15 py-6">
                  <dt className="font-sans text-[12px] text-[#B9B4AA]">Ort</dt>
                  <dd className="mt-2 font-sans text-[16px]">{art === "tel" ? "Telefonat" : "BEER Showroom"}</dd>
                  <dd className="mt-1 font-sans text-[15px] font-light text-[#D8D3C9]">
                    {art === "tel" ? `Wir rufen Sie an unter ${tel}` : "Badendorf 6, 85395 Wolfersdorf"}
                  </dd>
                </div>
                {person ? (
                  <div className="flex items-center gap-5 border-t border-white/15 pt-6">
                    {person.photo ? (
                      <span className="relative size-[72px] shrink-0 overflow-hidden rounded-full bg-espresso">
                        <CmsImage src={person.photo} srcSet={person.photoSrcSet} alt="" fill sizes="72px" className="object-cover" />
                      </span>
                    ) : null}
                    <div>
                      <dt className="font-sans text-[12px] text-[#B9B4AA]">Ihr Berater</dt>
                      <dd className="mt-1.5 font-sans text-[16px]">{person.name}</dd>
                      <dd className="mt-0.5 font-sans text-[15px] font-light text-[#D8D3C9]">Küchendesign</dd>
                    </div>
                  </div>
                ) : null}
              </dl>
            </div>

            <div>
              <p className={eyebrow}>Die nächsten Schritte</p>
              <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">So geht es weiter</h2>
              <ol className="mt-8 border-t border-[#E8DDD0]">
                {schritte.map((item, index) => (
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
                Es kommt etwas dazwischen? Kein Problem – rufen Sie uns einfach an, wir finden gemeinsam einen neuen Termin:{" "}
                <a href="tel:+498168909910" className="border-b border-bronze pb-px !text-gold">
                  08168 / 909910
                </a>
              </p>
            </div>
          </div>

          {art === "showroom" ? (
            <div className="mt-20 grid items-start gap-10 min-[861px]:mt-[130px] min-[861px]:grid-cols-2 min-[861px]:gap-16">
              {showroomFoto ? (
                <div className="relative aspect-[4/3] bg-karte">
                  <CmsImage src={showroomFoto.src} alt={showroomFoto.alt} fill sizes="(min-width:861px) 480px, 100vw" className="object-cover" />
                </div>
              ) : null}
              <div>
                <p className={eyebrow}>Ihr Weg zu uns</p>
                <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">Hier treffen wir uns</h2>
                <p className="mt-6 max-w-[440px] font-sans text-[16px] font-light leading-[1.8] text-[#4A4A46]">
                  Unser Showroom liegt direkt an der Manufaktur – Sie sehen also gleich, wo Ihre Küche entsteht.
                </p>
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
                  Route in Google Maps öffnen
                </a>
              </div>
            </div>
          ) : null}

          {vorfreude.length ? (
            <div className="mt-20 min-[861px]:mt-[130px]">
              <p className={eyebrow}>Bis dahin</p>
              <h2 className="mt-4 font-serif text-[32px] font-medium text-ink md:text-[40px]">Ein wenig Vorfreude</h2>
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
                <LocaleLink href="/beispiel/startseite" className="border-b border-bronze pb-[3px] font-sans text-[14px] !text-gold">
                  Zurück zur Startseite
                </LocaleLink>
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function Kalender() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.75h17M8 3.5v3M16 3.5v3M9 14.5l2 2 4-4" />
    </svg>
  );
}

function Haus() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11l8-6.5 8 6.5v8.5H4zM10 19.5v-5h4v5" />
    </svg>
  );
}
