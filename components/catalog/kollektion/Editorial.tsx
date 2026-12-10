import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import { cn } from "@/lib/utils";

type Foto = { src: string; srcSet?: string; alt: string };

/**
 * Preview B: an editorial page. Each collection is a chapter with its name set very large, its
 * CMS text in a narrow column, one big photo and one small one placed off-centre, and a lot of
 * calm space; the chapters change sides one after another. No movement apart from the site's
 * usual rise of headings.
 */
export function EditorialKapitel({
  name,
  line,
  text,
  big,
  small,
  links,
  flip = false,
  id,
}: {
  name: string;
  line?: string;
  text?: string;
  big?: Foto;
  small?: Foto;
  links: { href: string; label: string }[];
  flip?: boolean;
  id: string;
}) {
  return (
    <section className="px-5 py-24 sm:px-8 lg:px-gutter lg:py-40" aria-labelledby={id}>
      <h2
        id={id}
        data-rise=""
        className={cn(
          "font-serif text-[clamp(56px,19vw,88px)] leading-[0.85] font-normal tracking-[-0.02em] text-ink sm:text-[140px] lg:text-[clamp(160px,17vw,260px)]",
          flip && "lg:text-right",
        )}
      >
        {name}
      </h2>
      <div className="mt-10 grid gap-x-8 gap-y-12 lg:mt-16 lg:grid-cols-12">
        {big ? (
          <Frame
            src={big.src}
            srcSet={big.srcSet}
            alt={big.alt}
            className={cn("aspect-[4/3] lg:col-span-7", flip ? "lg:order-2 lg:col-start-6" : "")}
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        ) : null}
        <div className={cn("flex flex-col lg:col-span-4", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9")}>
          {line ? <p className="font-sans text-[16px] font-medium text-bronze">{line}</p> : null}
          {text ? <p className="mt-4 font-serif text-[24px] leading-[1.4] text-ink lg:text-[28px]">{text}</p> : null}
          {links.length ? (
            <div className="mt-8 flex flex-col items-start gap-3">
              {links.map((link) => (
                <LocaleLink key={link.href} href={link.href} className="btn-quiet">
                  {link.label}
                </LocaleLink>
              ))}
            </div>
          ) : null}
          {/* At least this much room between the links and the small photo. */}
          {small ? <div className="hidden shrink-0 lg:block lg:h-16" aria-hidden /> : null}
          {small ? (
            <Frame
              src={small.src}
              srcSet={small.srcSet}
              alt={small.alt}
              className="mt-12 aspect-[4/5] w-2/3 self-end lg:mt-auto lg:w-3/4"
              sizes="(max-width: 1024px) 66vw, 22vw"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

/**
 * Preview B on a collection's page: the kitchens as an index of large names, read one under the
 * other like a table of contents; every few rows a kitchen's photo stands large, off-centre.
 */
export function EditorialIndex({
  title,
  count,
  rows,
  all,
}: {
  title: string;
  count?: string;
  /** `right`: the row's photo stands on the right side. */
  rows: { href: string; title: string; meta?: string; photo?: Foto; right?: boolean }[];
  all: { href: string; label: string };
}) {
  return (
    <section className="px-5 py-24 sm:px-8 lg:px-gutter lg:py-36" aria-labelledby="editorial-index">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-b border-ink pb-6">
        <h2 id="editorial-index" data-rise="" className="font-serif text-[48px] leading-none text-ink lg:text-[72px]">
          {title}
        </h2>
        {count ? <p className="font-sans text-[15px] text-muted tabular-nums">{count}</p> : null}
      </div>
      <ol>
        {rows.map((row) => (
          <li key={row.href}>
            {row.photo ? (
              <LocaleLink href={row.href} className="my-16 block lg:my-24" tabIndex={-1} aria-hidden>
                <Frame
                  src={row.photo.src}
                  srcSet={row.photo.srcSet}
                  alt=""
                  className={cn("aspect-[16/10] lg:w-[58%]", row.right ? "lg:ml-auto" : "lg:ml-[8%]")}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </LocaleLink>
            ) : null}
            <LocaleLink
              href={row.href}
              className="group grid gap-1 border-b border-line py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8 lg:py-7"
            >
              <span className="font-serif text-[28px] leading-[1.15] text-ink transition-colors group-hover:text-bronze lg:col-span-9 lg:text-[40px]">
                {row.title}
              </span>
              {row.meta ? <span className="font-sans text-[15px] text-muted lg:col-span-3 lg:text-right">{row.meta}</span> : null}
            </LocaleLink>
          </li>
        ))}
      </ol>
      <p className="mt-12">
        <LocaleLink href={all.href} className="btn-quiet">
          {all.label}
        </LocaleLink>
      </p>
    </section>
  );
}
