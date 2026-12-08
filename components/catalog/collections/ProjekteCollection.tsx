import type { ReactNode } from "react";
import LocaleLink from "@/components/LocaleLink";
import { TERMIN_HREF } from "@/lib/cta";
import type { PresentedHub } from "@/lib/collection-present";
import type { Locale } from "@/lib/i18n";
import { kollektionPageHref } from "@/lib/kollektion";
import { KOLLEKTIONEN, kollektionHref } from "@/lib/project-archive";

// Wording from BEER's page design "BEER Referenzen". The number of kitchens is the real one.
const COPY = {
  de: {
    crumb: "Referenzen",
    eyebrow: "Referenzen",
    title: "Küchen, die wir gebaut haben –",
    emphasis: "und die geblieben sind.",
    intro: (count: number) =>
      `${count} Küchen zeigen wir Ihnen hier – jede davon in unserer Manufaktur in Wolfersdorf bei Freising geplant, gefertigt und bei Kunden im Raum München montiert. Zu jeder Referenz erfahren Sie Küchenform, Kollektion, Materialien, Geräte – und wer aus unserem Team sie entworfen hat.`,
    collectionsEyebrow: "Unsere Kollektionen",
    collectionsTitle: "Pure, Pro oder Premium?",
    collectionsText:
      "Jede BEER Küche entsteht in unserer Manufaktur. Die drei Kollektionen unterscheiden sich darin, wie viel Freiheit in Planung und Material steckt.",
    see: (name: string) => `${name}-Referenzen ansehen`,
    nextEyebrow: "Der nächste Schritt",
    nextTitle: "Die nächste Referenz",
    nextEmphasis: "könnte Ihre sein.",
    nextText: "Unverbindlich, am Telefon oder bei uns im Showroom in Wolfersdorf.",
    nextLabel: "Beratung anfragen",
  },
  en: {
    crumb: "References",
    eyebrow: "References",
    title: "Kitchens we have built –",
    emphasis: "and that have stayed.",
    intro: (count: number) =>
      `We show you ${count} kitchens here – each one planned and made in our workshop in Wolfersdorf near Freising and fitted for clients in the Munich area. For every reference you learn the layout, the collection, materials, appliances – and who in our team designed it.`,
    collectionsEyebrow: "Our collections",
    collectionsTitle: "Pure, Pro or Premium?",
    collectionsText:
      "Every BEER kitchen is made in our workshop. The three collections differ in how much freedom there is in planning and material.",
    see: (name: string) => `See ${name} references`,
    nextEyebrow: "The next step",
    nextTitle: "The next reference",
    nextEmphasis: "could be yours.",
    nextText: "No obligation, on the phone or with us in the showroom in Wolfersdorf.",
    nextLabel: "Request a consultation",
  },
} as const;

const EYEBROW = "font-sans text-[11px] uppercase tracking-[3px] text-bronze";
const lang = (locale: Locale) => (locale === "en" ? "en" : "de");

/** Where the page is, the heading and the intro; the chooser follows directly under it. */
export function ReferenzenKopf({ locale, count }: { locale: Locale; count: number }) {
  const copy = COPY[lang(locale)];
  return (
    <header className="px-5 pt-8 pb-12 sm:px-8 lg:px-gutter lg:pt-10 lg:pb-16">
      {/* The trail for search engines is in the page data (CollectionHub). */}
      <nav aria-label={locale === "en" ? "Breadcrumb" : "Brotkrumen"} className="font-sans text-[13px] font-light text-muted">
        <LocaleLink href="/" className="hover:text-ink">
          {locale === "en" ? "Home" : "Startseite"}
        </LocaleLink>
        <span className="mx-3" aria-hidden="true">/</span>
        <span className="text-ink">{copy.crumb}</span>
      </nav>
      <p className={`${EYEBROW} mt-14 lg:mt-16`}>{copy.eyebrow}</p>
      <h1 id="projekte-hero" className="mt-5 max-w-[60rem] font-serif text-[38px] leading-[1.12] font-medium text-ink md:text-[52px] lg:text-[60px]">
        {copy.title} <em style={{ fontStyle: "italic" }}>{copy.emphasis}</em>
      </h1>
      <p className="mt-6 max-w-[50rem] font-sans text-[17px] leading-[1.75] font-light text-muted">{copy.intro(count)}</p>
    </header>
  );
}

/** Pure, Pro, Premium in three columns, each with the way to its kitchens. No prices. */
export function KollektionenAbschnitt({ locale, withKitchens, base = "/projekte" }: { locale: Locale; withKitchens: string[]; base?: string }) {
  const copy = COPY[lang(locale)];
  return (
    <section className="px-5 pb-20 sm:px-8 lg:px-gutter lg:pb-28" aria-labelledby="referenzen-kollektionen">
      <p className={EYEBROW}>{copy.collectionsEyebrow}</p>
      <h2 id="referenzen-kollektionen" className="mt-4 font-serif text-[30px] leading-[1.2] font-medium text-ink lg:text-[34px]">
        {copy.collectionsTitle}
      </h2>
      <p className="mt-4 max-w-[46rem] font-sans text-[16px] leading-[1.7] font-light text-muted">{copy.collectionsText}</p>
      <ul className="mt-12 grid gap-x-7 gap-y-10 md:grid-cols-3">
        {KOLLEKTIONEN.items.map((item) => (
          <li key={item.slug} className="border-t border-line pt-6">
            <h3 className="font-serif text-[34px] leading-[1.1] text-bronze">
              <LocaleLink href={kollektionPageHref(item.slug)}>{item.name}</LocaleLink>
            </h3>
            <p className="mt-2 font-sans text-[15px] font-medium text-ink">{item.line[lang(locale)]}</p>
            <p className="mt-3 font-sans text-[15px] leading-[1.7] font-light text-muted">{item.text[lang(locale)]}</p>
            {withKitchens.includes(item.slug) ? (
              <p className="mt-5">
                <LocaleLink
                  href={kollektionHref(item.slug, base)}
                  className="border-b border-bronze pb-[3px] font-sans text-[15px] !text-gold hover:!text-bronze"
                >
                  {copy.see(item.name)}
                </LocaleLink>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The dark closing band with the way to a consultation. */
export function ReferenzenAbschluss({ locale }: { locale: Locale }) {
  const copy = COPY[lang(locale)];
  return (
    <section className="bg-nacht px-5 py-24 text-center md:px-12 md:py-[120px]">
      <p className="font-sans text-[11px] tracking-[3px] text-messing uppercase">{copy.nextEyebrow}</p>
      <span className="mx-auto mt-5 mb-9 block h-px w-14 bg-messing" aria-hidden />
      <h2 className="font-serif text-[34px] leading-[1.2] font-medium text-[#FBF9F5] md:text-[42px]">
        {copy.nextTitle} <em style={{ fontStyle: "italic" }}>{copy.nextEmphasis}</em>
      </h2>
      <p className="mx-auto mt-[18px] mb-9 max-w-[760px] font-sans text-[16px] leading-[1.7] font-light text-[#B9B4AA]">{copy.nextText}</p>
      <LocaleLink
        href={TERMIN_HREF}
        className="inline-block border border-messing px-9 py-4 font-sans text-[13px] font-medium tracking-[2.5px] !text-messing uppercase transition-colors hover:bg-messing hover:!text-ink"
      >
        {copy.nextLabel}
      </LocaleLink>
    </section>
  );
}

/**
 * The overview of the reference kitchens, after BEER's page design: heading and intro, the
 * chooser with the list of kitchens, the three collections (all passed in by the route), and the
 * dark closing band with the way to a consultation.
 */
export default function ProjekteCollection({
  hub,
  children,
}: {
  hub: PresentedHub;
  children?: ReactNode;
}) {
  return (
    <main className="bg-paper">
      {children}

      <ReferenzenAbschluss locale={hub.locale} />
    </main>
  );
}
