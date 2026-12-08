import type { Metadata } from "next";
import Accordion from "@/components/Accordion";
import EmpfehlungForm from "@/components/EmpfehlungForm";
import { Frame } from "@/components/catalog/collections/parts";
import { HOUSE_MEDIA, houseSrc } from "@/lib/house-photos";
import { getRequestLocale } from "@/lib/locale";
import { REFERRAL } from "@/lib/referral";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 120;

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Empfehlen", description: `${REFERRAL.title} ${REFERRAL.lede}`, path: "/empfehlen" });
}

/** The team at the table in the workshop (Über BEER gallery). */
const PHOTO = HOUSE_MEDIA.ueber.gallery[2];

/**
 * BEER's referral programme, part of "Über BEER". Every text is the old site's
 * (www.beer.de/pages/empfehlen), word for word, see lib/referral.ts; the old site had it in German
 * only, so the English address shows the German page.
 */
export default async function EmpfehlenPage() {
  const locale = await getRequestLocale();
  const t = REFERRAL;
  const side = "px-5 sm:px-8 lg:px-gutter";

  return (
    <main className="bg-paper" lang={locale === "en" ? "de" : undefined}>
      {/* Opening, as the banner of the other Über BEER pages. */}
      <section className={`bg-paper pt-10 pb-6 lg:pt-16 ${side}`} aria-labelledby="empfehlen-title">
        <p className="type-eyebrow text-gold">{t.eyebrow}</p>
        <div className="mt-6 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <h1 id="empfehlen-title" className="t-display text-ink lg:col-span-7">
            {t.title}
          </h1>
          <div className="lg:col-span-5">
            <p className="max-w-md font-sans text-[16px] leading-relaxed font-light text-muted">{t.lede}</p>
            <a href="#formular" className="pill pill-primary mt-8 inline-block">
              {t.cta}
            </a>
          </div>
        </div>
        {PHOTO ? (
          <Frame
            src={houseSrc(PHOTO.src, 2560)}
            alt={PHOTO.alt}
            className="mt-12 aspect-[16/9] w-full lg:aspect-[21/9]"
            imgClassName="object-cover object-center"
            priority
            sizes="100vw"
          />
        ) : null}
      </section>

      {/* So funktioniert es */}
      <section className={`py-16 lg:py-28 ${side}`} aria-labelledby="empfehlen-how">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <span className="mb-8 block h-px w-14 bg-gold" aria-hidden="true" />
            <p className="type-eyebrow text-muted">{t.howEyebrow}</p>
            <h2 id="empfehlen-how" className="t-section mt-3 text-ink">
              {t.howTitle}
            </h2>
          </div>
          <ol className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            {t.steps.map((step) => (
              <li key={step.nr} className="border-t border-line pt-6">
                <span className="font-serif text-[34px] leading-none text-gold" aria-hidden="true">
                  {step.nr}
                </span>
                <h3 className="mt-5 font-serif text-[22px] leading-tight text-ink">{step.title}</h3>
                <p className="mt-3 font-sans text-[15px] leading-relaxed font-light text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Win-Win-Win */}
      <section className={`bg-karte py-16 lg:py-24 ${side}`} aria-labelledby="empfehlen-win">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <h2 id="empfehlen-win" className="t-section text-ink lg:col-span-4">
            {t.winTitle}
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="font-sans text-[16px] leading-relaxed font-light text-muted">{t.winText}</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {t.winPoints.map((point) => (
                <li key={point} className="flex items-baseline gap-3 font-sans text-[15px] text-ink">
                  <span className="h-px w-4 shrink-0 translate-y-[-0.25em] bg-gold" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <a href="#formular" className="pill pill-primary mt-10 inline-block">
              {t.cta}
            </a>
          </div>
        </div>
      </section>

      {/* Ihre Vorteile */}
      <section className={`py-16 lg:py-28 ${side}`} aria-labelledby="empfehlen-rewards">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <span className="mb-8 block h-px w-14 bg-gold" aria-hidden="true" />
            <p className="type-eyebrow text-muted">{t.rewardsEyebrow}</p>
            <h2 id="empfehlen-rewards" className="t-section mt-3 text-ink">
              {t.rewardsTitle}
            </h2>
            <p className="mt-5 max-w-sm font-sans text-[16px] leading-relaxed font-light text-muted">{t.rewardsText}</p>
          </div>
          <ol className="lg:col-span-8">
            {t.rewards.map((reward) => (
              <li key={reward.label} className="grid gap-2 border-t border-line py-7 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
                <p className="type-eyebrow pt-1 text-gold">{reward.label}</p>
                <div>
                  {"title" in reward && reward.title ? <h3 className="font-serif text-[24px] leading-tight text-ink">{reward.title}</h3> : null}
                  <p className="mt-2 font-sans text-[15px] leading-relaxed font-light text-muted">{reward.text}</p>
                  {"note" in reward && reward.note ? <p className="mt-2 font-sans text-[13px] leading-5 text-muted">{reward.note}</p> : null}
                </div>
              </li>
            ))}
            <li className="border-t border-line" aria-hidden="true" />
          </ol>
        </div>
      </section>

      {/* Noch Fragen? */}
      <section className={`bg-karte py-16 lg:py-24 ${side}`} aria-labelledby="empfehlen-faq">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="type-eyebrow text-muted">{t.faqEyebrow}</p>
            <h2 id="empfehlen-faq" className="t-section mt-3 text-ink">
              {t.faqTitle}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <Accordion items={[...t.faq]} />
          </div>
        </div>
      </section>

      {/* The form of the old Microsoft Forms page */}
      <section id="formular" className={`scroll-mt-20 py-16 lg:py-28 ${side}`} aria-labelledby="empfehlen-form">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <span className="mb-8 block h-px w-14 bg-gold" aria-hidden="true" />
            <p className="type-eyebrow text-muted">{t.cta}</p>
            <h2 id="empfehlen-form" className="t-section mt-3 text-ink">
              {t.form.intro}
            </h2>
          </div>
          <div className="max-w-2xl lg:col-span-7 lg:col-start-6">
            <EmpfehlungForm />
          </div>
        </div>
      </section>
    </main>
  );
}
