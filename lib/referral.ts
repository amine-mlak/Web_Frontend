/**
 * BEER's referral programme ("Empfehlen", /empfehlen). Texts, rewards, questions and form fields are
 * taken word for word from the old site, www.beer.de/pages/empfehlen and its Microsoft Forms form
 * "BEER - Empfehlen" (read on 8 Dec 2026). The old site had no English version.
 */

/**
 * Switch for sending the referral form. While false the page shows the form, checks it in the
 * browser and sends nothing; /api/empfehlung refuses every request. Turn it on only once n8n
 * handles lead_source "empfehlung" (and BEER knows where these requests land).
 */
export const REFERRAL_SENDING = false;

/** Where the old site's "Jetzt empfehlen" buttons led: BEER's Microsoft Forms form. */
export const OLD_REFERRAL_FORM =
  "https://forms.office.com/Pages/ResponsePage.aspx?id=7YqL_P_t_0q1irhKeal844D4R_9rikxCiknrvYCQs8JUQzhSWkxERVRWMTE2QkI0MUM1MkFBUzVHRi4u";

export type ReferralReward = { label: string; title?: string; text: string; note?: string };

const EXTRA = "Sie erhalten diese Prämie zusätzlich, zu dem 200 € Amazon-Gutschein, als besonderen Dank.";

export const REFERRAL = {
  eyebrow: "Empfehlen",
  title: "Sie sind begeistert von unseren Herzblut Küchen?",
  lede: "Dann machen wir es Ihnen jetzt maximal leicht, uns weiter zu empfehlen.",
  cta: "Jetzt empfehlen",
  howEyebrow: "So funktioniert es",
  howTitle: "So können Sie uns empfehlen und gleichzeitig profitieren.",
  steps: [
    {
      nr: "01",
      title: "Empfehlungs-Link erstellen",
      text: 'Klicken Sie auf "Jetzt empfehlen" füllen Sie das Formular aus und erstellen Sie Ihren Empfehlungslink.',
    },
    {
      nr: "02",
      title: "Empfehlungs-Link versenden",
      text: "Versenden Sie Ihren Empfehlungslink mit einem kurzen Begleitschreiben an Freunde und Bekannte.",
    },
    {
      nr: "03",
      title: "Belohnung erhalten",
      text: "Für jede Empfehlung, die über Ihren Link Kunde bei uns wird, dürfen Sie sich über eine Belohnung freuen.",
    },
  ],
  winTitle: "Win-Win-Win Situation",
  winText:
    "Wenn Sie uns weiterempfehlen, gewinnen alle Beteiligten. Ihre Empfehlung erhält eine absolute Top Betreuung durch uns und wird Ihnen für Ihren Tipp danken. Sie erhalten für jede erfolgreiche Empfehlung spannende Vorteile und wir freuen uns über einen neuen Kunden. Win-Win-Win also.",
  winPoints: ["In wenigen Sekunden erledigt", "Hoher Mehrwert für Ihre Bekannten", "Direkte Erfolgsbeteiligung"],
  rewardsEyebrow: "Ihre Vorteile",
  rewardsTitle: "Folgende Vorteile warten auf Sie.",
  rewardsText:
    "Für jede erfolgreiche Empfehlung erhalten Sie spannende Vorteile. Je mehr Menschen Sie von uns erzählen, desto mehr profitieren Sie.",
  rewards: [
    {
      label: "1. Empfehlung",
      title: "Brotmesser + Schneidebrett",
      text: "Für die 1. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen mit einem hochwertiges Schneidebrett in massiver Akazie mit edlem Brotmesser von Güde.",
    },
    {
      // The old site's card had the placeholder "Heading" as its title; its tab said "Ab Empfehlung 2".
      label: "Jede weitere Empfehlung",
      text: "Ab der 2. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen immer mit jeweils 200 Euro Wertgutschein von Amazon.",
    },
    {
      label: "5. Empfehlung on TOP",
      title: "Grill & Wine Event",
      text: "Für die 5. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen mit einem chilligen Grillabend mit leckeren Speisen und feinen Weinen von unserem Weinsomelier.",
      note: EXTRA,
    },
    {
      label: "10. Empfehlung on Top",
      title: "Premium Küchen Service",
      text: "Für die 10. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen mit einem Premium-Küchen-Service für Ihre eigene Küche. Fronten justieren, Beschläge überprüfen, Sockel aussaugen, Oberflächen überprüfen und Arbeitsplattenfinish.",
      note: EXTRA,
    },
    {
      label: "15. Empfehlung on TOP",
      title: "Quooker",
      text: "Für die 15. Empfehlung, die bei uns zum Kunden wird bedanken wir uns bei Ihnen mit einem hochwertigen Quooker in Edelstahl im Wert von 1400,- Euro.",
      note: EXTRA,
    },
    {
      label: "20. Empfehlung on TOP",
      title: "Miele Grill",
      text: "Für die 20. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen mit einem hochwertigen Miele-Grill im Wert von 3000,- Euro.",
      note: EXTRA,
    },
    {
      label: "30. Empfehlung on TOP",
      title: "Outdoor Küche Miele",
      text: "Für die 30. Empfehlung, die bei uns zum Kunden wird, bedanken wir uns bei Ihnen mit einer edlen Outdoorküche von Miele im Wert von 12.000 Euro inklusive Einweisung.",
      note: EXTRA,
    },
  ] satisfies ReferralReward[],
  faqEyebrow: "Noch Fragen?",
  faqTitle: "Diese Fragen bekommen wir häufig gestellt",
  faq: [
    {
      question: "Wie oft kann ich Euch weiterempfehlen?",
      answer: "Sie können uns grundsätzlich an so viele spannende Menschen wie Sie möchten weiterempfehlen.",
    },
    {
      question: "Wann bekomme ich die Belohnung?",
      answer: "Wenn eine direkte Empfehlung von Ihnen Kunde wird, erhalten Sie mit dem ersten Geldeingang Ihre Belohnung.",
    },
    {
      question: "An wen soll ich Euch weiterempfehlen?",
      answer:
        "Zu uns passen besonders Menschen, die sich bewusst für Qualität entscheiden: Sie wünschen sich eine persönliche, individuelle Beratung statt Standardlösungen, schätzen echte Materialien und legen Wert auf regionale sowie nachhaltige Fertigung. Kurz gesagt – Kunden, denen ihre Küche wichtig ist und die sie nicht einfach kaufen, sondern gemeinsam mit uns entwickeln möchten.",
    },
    {
      question: "Gibt es Bedingungen?",
      answer:
        "1. Jeder Neukunde kann einen Empfehlungscode einlösen. Codes sind nicht kombinierbar. 2. Der Neukunde muss den Empfehlungscode bei der ersten Terminvereinbarung über das Online-Terminbuchungs-Formular eintragen.",
    },
    {
      question: "Wie informiert Ihr mich, ob meine Empfehlung Kunde geworden ist?",
      answer: "Sie erhalten regelmäßig Updates zu den eingereichten Empfehlungen per Mail.",
    },
  ],
  /** The Microsoft Forms form "BEER - Empfehlen". */
  form: {
    title: "BEER - Empfehlen",
    intro: "Empfehlen Sie uns an Ihre Freunde und Bekannte weiter.",
    firstName: "Vorname",
    lastName: "Nachname",
    email: "E-Mail-Adresse",
    privacy: [
      "Unsere",
      "Datenschutzhinweise",
      'erklären, wie wir Ihre Daten erfassen, nutzen und schützen. Mit "Ich stimme zu" willigen Sie in die Datenverarbeitung gemäß unseren Hinweisen ein.',
    ],
    consent: "Ich stimme zu",
    submit: "Jetzt empfehlen",
  },
} as const;

export type ReferralInput = { first_name?: unknown; last_name?: unknown; email?: unknown; consent?: unknown };
export type ReferralField = "firstName" | "lastName" | "email" | "consent";
export type ReferralError = "invalid_first_name" | "invalid_last_name" | "invalid_email" | "missing_consent";

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

/** The same check in the browser and on the server. */
export function validateReferral(
  input: ReferralInput,
):
  | { ok: true; request: { firstName: string; lastName: string; email: string } }
  | { ok: false; field: ReferralField; reason: ReferralError } {
  const firstName = text(input.first_name, 60);
  const lastName = text(input.last_name, 60);
  const email = text(input.email, 120).toLowerCase();
  if (firstName.length < 1) return { ok: false, field: "firstName", reason: "invalid_first_name" };
  if (lastName.length < 1) return { ok: false, field: "lastName", reason: "invalid_last_name" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: "email", reason: "invalid_email" };
  if (input.consent !== true) return { ok: false, field: "consent", reason: "missing_consent" };
  return { ok: true, request: { firstName, lastName, email } };
}
