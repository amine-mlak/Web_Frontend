import type { ReactNode } from "react";
import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The page scheme of /geraete, shared by the overviews built after it (Geräte, Küchenfarben,
 * Küchenstile, Kollektion): photo strips that open (OpeningPhotos) with a panel of quiet links
 * each, the title under the photos, then a list of what there is to choose from. Christian Beer,
 * 3 and 5 Dec 2026: one kind of sub-menu for these pages, with the quiet buttons of the Geräte page.
 */

export type SchemeLink = {
  href: string;
  label: string;
  /** A CSS colour or gradient: the link shows it as a small dot (the kitchen's tone). */
  tone?: string;
  /** Only from 1024px wide: on phones the open strip has no room for more than a few buttons. */
  wide?: boolean;
  /** The page the visitor is on: the button is filled and marked as the current page. */
  current?: boolean;
};

/** The quiet buttons in a strip's panel, on the photo. */
export function SchemeLinks({ links, className }: { links: SchemeLink[]; className?: string }) {
  if (links.length === 0) {
    return null;
  }
  return (
    <ul className={cn("mt-5 flex flex-wrap gap-2", className)}>
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`} className={link.wide ? "max-lg:hidden" : undefined}>
          <LocaleLink
            href={link.href}
            aria-current={link.current ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-sans text-[15px] backdrop-blur-sm transition-colors hover:bg-paper hover:text-ink",
              link.current ? "border-paper bg-paper text-ink" : "border-paper/60 bg-ink/20",
            )}
          >
            {link.tone ? (
              <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-paper/80" style={{ background: link.tone }} />
            ) : null}
            {link.label}
          </LocaleLink>
        </li>
      ))}
    </ul>
  );
}

/** What a strip shows once it is open: its name, a sentence, the quiet buttons and a small note. */
export function SchemePanel({
  title,
  href,
  line,
  text,
  links = [],
  note,
  tone,
  noteWide = false,
}: {
  title: string;
  /** The page the name leads to. Without one the name is plain text. */
  href?: string;
  /** A short line under the name (a collection's "zeile"). */
  line?: string;
  text?: string;
  links?: SchemeLink[];
  /** The line about the photo: whose photo, which kitchen. */
  note?: ReactNode;
  /** The tone beside the name (Küchenfarben). */
  tone?: string;
  /** The note only from 1024px wide, where the open strip has room for it. */
  noteWide?: boolean;
}) {
  return (
    <>
      <h2 className="t-section flex items-center gap-4 text-paper">
        {tone ? (
          <span aria-hidden className="size-7 shrink-0 rounded-full border border-paper/60" style={{ background: tone }} />
        ) : null}
        {href ? <LocaleLink href={href}>{title}</LocaleLink> : title}
      </h2>
      {line ? <p className="mt-2 font-sans text-[15px] font-medium text-paper/90">{line}</p> : null}
      {text ? (
        <p className="mt-3 max-w-md font-sans text-[17px] leading-relaxed font-light text-paper/90">{text}</p>
      ) : null}
      <SchemeLinks links={links} />
      {note ? (
        <p className={cn("mt-5 max-w-xl font-sans text-[14px] leading-relaxed text-paper/70", noteWide && "max-lg:hidden")}>{note}</p>
      ) : null}
    </>
  );
}

/** The link in a strip's note ("Zur Küche: …", "Zur Marke: …"). */
export function SchemeNoteLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <LocaleLink href={href} className="text-paper underline decoration-messing underline-offset-4">
      {children}
    </LocaleLink>
  );
}

/** The title under the photos: where the page sits, its name, the sentence beside it and the two main ways on. */
export function SchemeHead({
  id,
  title,
  lede,
  note,
  cta,
  locale,
  crumbs,
}: {
  id: string;
  title: string;
  lede?: string;
  note?: string;
  cta: { href?: string; label: string };
  locale: Locale;
  /** The pages above this one; the trail is also written for search engines. */
  crumbs?: { items: { href: string; label: string }[]; current: string };
}) {
  return (
    <section className="px-5 pt-8 pb-10 sm:px-8 lg:px-gutter lg:pt-10 lg:pb-14" aria-labelledby={id}>
      {crumbs ? <Breadcrumbs items={crumbs.items} current={crumbs.current} locale={locale} tone="ink" /> : null}
      <div className={cn("grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8", crumbs && "mt-6")}>
        <h1 id={id} className="t-display lg:col-span-6">
          {title}
        </h1>
        <div className="lg:col-span-5 lg:col-start-8">
          {lede ? <p className="t-lede text-muted">{lede}</p> : null}
          {note ? <p className="mt-4 font-sans text-[14px] leading-relaxed text-muted">{note}</p> : null}
          <CtaPair href={cta.href} label={cta.label} locale={locale} className="mt-7" />
        </div>
      </div>
    </section>
  );
}

export type SchemeChoice = {
  href: string;
  title: string;
  text?: string;
  /** A second, quieter sentence. */
  note?: string;
  /** Small facts under the text (a style's "Eckdaten"). */
  facts?: { value: string; label: string }[];
  /** The tone beside the name (Küchenfarben). */
  tone?: string;
  /** The link under the item. */
  more: string;
};

/** Everything on the page in two columns between hairlines, each with its way to its own page. */
export function SchemeChoices({ id, title, items }: { id: string; title: string; items: SchemeChoice[] }) {
  if (items.length === 0) {
    return null;
  }
  return (
    <section className="px-5 py-16 sm:px-8 lg:px-gutter lg:py-24" aria-labelledby={id}>
      <h2 id={id} className="t-section">
        {title}
      </h2>
      <ul className="mt-10 grid gap-x-16 border-t border-line md:grid-cols-2 lg:mt-14">
        {items.map((item) => (
          <li key={`${item.href}-${item.title}`} className="border-b border-line py-8">
            <h3 className="t-item flex items-center gap-3">
              {item.tone ? (
                <span aria-hidden className="size-5 shrink-0 rounded-full border border-ink/20" style={{ background: item.tone }} />
              ) : null}
              <LocaleLink href={item.href}>{item.title}</LocaleLink>
            </h3>
            {item.text ? <p className="mt-3 max-w-xl font-sans text-[16px] leading-relaxed text-ink">{item.text}</p> : null}
            {item.note ? (
              <p className="mt-2 max-w-xl font-sans text-[16px] leading-relaxed text-muted">{item.note}</p>
            ) : null}
            {item.facts?.length ? (
              <dl className="mt-4 flex max-w-xl flex-wrap gap-x-6 gap-y-1 font-sans text-[15px] leading-relaxed">
                {item.facts.map((fact) => (
                  <div key={`${fact.value}-${fact.label}`}>
                    <dt className="inline text-ink">{fact.value}</dt> <dd className="inline text-muted">{fact.label}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <LocaleLink href={item.href} className="btn-quiet mt-5">
              {item.more}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
