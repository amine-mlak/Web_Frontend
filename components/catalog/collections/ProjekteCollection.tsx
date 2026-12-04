import type { ReactNode } from "react";
import LocaleLink from "@/components/LocaleLink";
import type { PresentedHub } from "@/lib/collection-present";
import { Frame, HubEnd, StatementBand } from "@/components/catalog/collections/parts";
import { QuoteLine } from "@/components/catalog/clusters/parts";

/** The page's own heading: BEER always says "Referenzen" (the address /projekte stays). */
const COPY = {
  de: { title: "Referenzen" },
  en: { title: "References" },
} as const;

/**
 * The overview of the reference kitchens. A short hero with the newest kitchen's photo carries
 * the heading "Referenzen"; the chooser (all references, style, colour, form, collection) and
 * the list of every kitchen follow directly under it (ProjectArchive).
 */
export default function ProjekteCollection({
  hub,
  children,
}: {
  hub: PresentedHub;
  children?: ReactNode;
}) {
  const copy = COPY[hub.locale === "en" ? "en" : "de"];
  const lead = hub.branches[0];

  return (
    <main className="bg-paper">
      {/* Short enough that the chooser shows on the first screen. */}
      <section data-site-hero="" className="relative isolate -mt-14 min-h-[52svh] bg-nacht lg:min-h-[58svh]" aria-labelledby="projekte-hero">
        <Frame
          src={lead?.image || hub.heroImage}
          alt={lead?.alt || hub.heroAlt}
          srcSet={lead?.srcSet}
          className="absolute inset-0"
          priority
          sizes="100vw"
          drift
        />
        <div className="hero-scrim absolute inset-0" aria-hidden />
        <div className="relative z-10 flex min-h-[52svh] items-end px-5 pb-10 sm:px-8 lg:min-h-[58svh] lg:px-gutter lg:pb-12">
          <div className="grid w-full items-end gap-x-12 gap-y-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 id="projekte-hero" className="t-display text-paper">
                {copy.title}
              </h1>
              {hub.lede ? <p className="t-lede mt-5 max-w-lg text-paper/90">{hub.lede}</p> : null}
            </div>
            {/* The kitchen on the photo, and the way to it. */}
            {lead?.href ? (
              <LocaleLink
                href={lead.href}
                className="group block text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper lg:col-span-5 lg:justify-self-end lg:text-right"
              >
                {lead.meta ? <span className="block font-sans text-[14px] text-paper/80">{lead.meta}</span> : null}
                <span className="mt-1 block font-serif text-[22px] leading-[1.25] underline decoration-paper/0 decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-paper/60 lg:text-[24px]">
                  {lead.title} <span aria-hidden="true">→</span>
                </span>
              </LocaleLink>
            ) : null}
          </div>
        </div>
      </section>

      {/* Directly under the heading: the chooser and every reference kitchen (ProjectArchive). */}
      {children}

      <StatementBand statement={hub.statement} note={hub.statementNote} tone="karte" rule={false} />
      <QuoteLine quote={hub.quote} source={hub.quoteSource} tone="nacht" />

      <HubEnd hub={hub} />
    </main>
  );
}
