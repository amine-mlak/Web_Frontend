import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import PageEnd from "@/components/catalog/PageEnd";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import { MAIN_ACTIONS } from "@/lib/cta";
import type { ColourEntry } from "@/lib/colour-page";
import { colourTone, type ColourChoice } from "@/lib/home-colours";
import { SchemeHead, SchemePanel, type SchemeLink } from "@/components/catalog/Scheme";
import HouseCard from "@/components/catalog/HouseCard";
import ProjectFeature from "@/components/catalog/ProjectFeature";
import { Frame } from "@/components/catalog/collections/parts";
import { Crumbs, SoftClose } from "@/components/catalog/clusters/parts";
import type { ClusterHouse, ClusterSwatch, PresentedCluster } from "@/lib/collection-clusters";
import type { PresentedTopic } from "@/lib/collection-topics";
import TopicReading from "@/components/catalog/clusters/TopicReading";
import { PageGuide, PageQuestions } from "@/components/catalog/PageDepth";
import FarbenStudie, { type FarbenKapitel } from "@/components/catalog/clusters/FarbenStudie";
import { photoKey } from "@/lib/utils";

/** The study opens on the start page's colours: Weiß, Schwarz, then Grau (where Greige leads). */
const STUDY_ORDER = ["weiss", "schwarz", "grau"];

function isLight(hex: string) {
  const raw = hex.replace("#", "");
  const value = raw.length === 3 ? raw.split("").map((char) => `${char}${char}`).join("") : raw;
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
}

function projectCount(count: number, locale: PresentedCluster["locale"]) {
  if (locale === "en") return `${count} ${count === 1 ? "reference" : "references"}`;
  return `${count} ${count === 1 ? "Referenz" : "Referenzen"}`;
}

/** Greige has no colour page of its own: its kitchens carry the label Grau (taupe and greige count as Grau). */
const GREIGE_PAGE = "grau";

/**
 * The overview of the colours in the page scheme of /geraete. Christian Beer, 5 Dec 2026: quiet
 * buttons as on the Geräte page, in the kitchens' own tones, and only the four colours of the
 * start page: Weiß, Schwarz, Greige and "Alle Farben". Every other colour page is a button inside
 * "Alle Farben" and stays in the list under the title.
 */
export function FarbenOverview({
  hub,
  colours,
  choices,
  path,
}: {
  hub: PresentedCluster;
  colours: ColourEntry[];
  /** The start page's four colour choices (lib/home-colours.ts). */
  choices: ColourChoice[];
  path: string;
}) {
  const en = hub.locale === "en";
  const view = (name: string) => (en ? `See ${name.charAt(0).toLowerCase()}${name.slice(1)}` : `${name} ansehen`);
  const button = (colour: ColourEntry, label = view(colour.name)): SchemeLink => ({ href: colour.href, label, tone: colour.hex });
  const photos = choices
    .filter((choice) => choice.image)
    .map((choice, index) => {
      const own = choice.slug ? colours.find((colour) => colour.slug === choice.slug) : undefined;
      // A choice in two colours stands for all of them; one in a single colour is Greige.
      const all = !own && Boolean(choice.split);
      const greige = !own && !all ? colours.find((colour) => colour.slug === GREIGE_PAGE) : undefined;
      const links = own
        ? [button(own)]
        : all
          ? colours.map((colour) => button(colour, colour.name))
          : greige
            ? [button(greige)]
            : [];
      const tone = colourTone(choice);
      return {
        id: choice.slug || `farbe-${index}`,
        title: choice.name,
        tone,
        image: { src: choice.image, alt: choice.alt || choice.name },
        panel: <SchemePanel title={choice.name} href={own?.href} text={choice.text} links={links} tone={tone} />,
      };
    });

  // The large photo of each colour is not shown again in another colour's row of kitchens.
  const covers = new Set(colours.map((colour) => photoKey(colour.image)));
  const rank = (slug: string) => (STUDY_ORDER.includes(slug) ? STUDY_ORDER.indexOf(slug) : STUDY_ORDER.length);
  const chapters: FarbenKapitel[] = [...colours]
    .sort((first, second) => rank(first.slug) - rank(second.slug))
    .map((colour) => ({
      slug: colour.slug,
      name: colour.name,
      hex: colour.hex,
      href: colour.href,
      image: colour.image,
      text: colour.reading || colour.intro,
      count: colour.count,
      kitchens: colour.houses.filter((house) => !covers.has(photoKey(house.image))).map((house) => ({ href: house.href, title: house.title, image: house.image, srcSet: house.srcSet })),
    }));

  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd path={path} name={hub.title} description={hub.lede} items={hub.branches} locale={hub.locale} />
      <OpeningPhotos photos={photos} label={en ? "Choose a colour" : "Farbe wählen"} />

      <SchemeHead
        id="farben-hero"
        title={hub.emphasis ? `${hub.title} ${hub.emphasis}` : hub.title}
        lede={hub.lede}
        cta={{ href: MAIN_ACTIONS.termin.href, label: MAIN_ACTIONS.termin.label[en ? "en" : "de"] }}
        locale={hub.locale}
        crumbs={{ items: hub.crumbs?.length ? hub.crumbs : [{ href: hub.parentHref ?? "/kuechen", label: hub.parentLabel ?? "" }], current: hub.title }}
      />

      {/* The colours one by one: the photo and the page's tone follow the colour being read. */}
      <FarbenStudie chapters={chapters} locale={hub.locale} />

      {/* BEER's word on choosing a colour, after the colours themselves. */}
      {hub.statement ? (
        <section className="border-t border-line px-5 py-16 sm:px-8 lg:px-gutter lg:py-24" aria-labelledby="farben-lesen">
          {/* The colour dots once more, as a quiet line above the sentence it belongs to. */}
          <p aria-hidden className="flex gap-2">
            {chapters.map((chapter) => (
              <span key={chapter.slug} className="size-3.5 rounded-full border border-ink/15" style={{ backgroundColor: chapter.hex }} />
            ))}
          </p>
          <h2 id="farben-lesen" className="mt-8 max-w-[46rem] font-serif text-[28px] leading-[1.25] font-medium text-ink sm:text-[34px] lg:text-[40px]">
            {hub.statement}
          </h2>
          {hub.statementNote ? <p className="mt-6 max-w-md font-sans text-[16px] leading-relaxed text-muted">{hub.statementNote}</p> : null}
        </section>
      ) : null}
      <PageEnd
        closing={false}
        title={hub.closeTitle}
        tiles={hub.siblings.map((sibling) => ({ href: sibling.href, title: sibling.title, text: sibling.text, image: sibling.image }))}
        tilesTitle={hub.locale === "en" ? "More kitchen worlds" : "Weitere Küchenwelten"}
        locale={hub.locale}
      />
    </main>
  );
}

/** One panel per colour: a real kitchen in that colour above, the colour itself below. */
function SwatchField({
  swatches,
  label,
  locale,
  tall,
}: {
  swatches: ClusterSwatch[];
  label: string;
  locale: PresentedCluster["locale"];
  tall?: boolean;
}) {
  if (swatches.length === 0) {
    return null;
  }

  return (
    <ul
      className={`grid sm:grid-cols-2 ${swatches.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      aria-label={label}
    >
      {swatches.map((swatch) => {
        const light = isLight(swatch.hex);
        return (
          <li key={swatch.href}>
            <LocaleLink href={swatch.href} className="group flex h-full flex-col">
              {swatch.image ? (
                <Frame
                  src={swatch.image}
                  alt={swatch.title}
                  className={tall ? "aspect-[4/5] lg:aspect-[3/4]" : "aspect-[4/3]"}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              ) : null}
              <div
                className={`flex flex-1 flex-col justify-end px-6 ${tall ? "py-8" : "py-6"} ${light ? "border-x border-b border-line" : ""}`}
                style={{ backgroundColor: swatch.hex }}
              >
                <span
                  className={`block leading-none ${tall ? "t-feature" : "t-item"} ${
                    light ? "text-ink" : "text-paper"
                  }`}
                >
                  {swatch.title}
                </span>
                {swatch.count ? (
                  <span className={`mt-3 font-sans text-[14px] ${light ? "text-ink/70" : "text-paper/75"}`}>
                    {projectCount(swatch.count, locale)}
                  </span>
                ) : null}
              </div>
            </LocaleLink>
          </li>
        );
      })}
    </ul>
  );
}

function ColourHouse({ house }: { house: ClusterHouse }) {
  return (
    <li>
      <HouseCard
        house={house}
        frameClassName="aspect-[4/3]"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        meta="tight"
      />
    </li>
  );
}

const GRID = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

/** All projects in this colour: twelve first, the rest one click away on the same page. */
function ColourProjects({ hub, more }: { hub: PresentedTopic; more?: boolean }) {
  const houses = hub.taggedHouses ?? hub.houses;
  if (houses.length === 0) {
    return null;
  }
  const en = hub.locale === "en";
  const first = houses.slice(0, 12);
  const rest = houses.slice(12);
  // "Weiße Küchen" → "Weitere weiße Küchen" after the kitchens shown one by one above.
  const name = hub.heroAlt.charAt(0).toLowerCase() + hub.heroAlt.slice(1);
  const heading = hub.allHousesTitle
    ? hub.allHousesTitle
    : more
    ? en
      ? `More ${name}`
      : `Weitere ${name}`
    : en
      ? `${hub.heroAlt} from our references`
      : `${hub.heroAlt} aus unseren Referenzen`;
  return (
    <section className="border-t border-line px-5 py-16 sm:px-8 lg:px-gutter lg:py-20" aria-labelledby="farben-projekte">
      <h2 id="farben-projekte" className="t-section text-ink">
        {heading}
      </h2>
      <ul className={`mt-10 ${GRID}`}>
        {first.map((house) => (
          <ColourHouse key={house.href} house={house} />
        ))}
      </ul>
      {rest.length ? (
        <details className="group/more mt-12">
          <summary className="btn-quiet cursor-pointer list-none group-open/more:hidden [&::-webkit-details-marker]:hidden">
            {en ? `Show all ${houses.length} references` : `Alle ${houses.length} Referenzen zeigen`}
          </summary>
          <ul className={GRID}>
            {rest.map((house) => (
              <ColourHouse key={house.href} house={house} />
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

export function FarbenTopic({ hub, slug }: { hub: PresentedTopic; slug: string }) {
  const hex = hub.hex || "#f4f1ea";
  const light = isLight(hex);
  const features = hub.features ?? [];
  const reading = (hub.lesetext ?? "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <main className="bg-paper">
      <section style={{ backgroundColor: hex }} aria-labelledby="farben-topic">
        <div className="grid items-end lg:grid-cols-12">
          <div className="px-5 py-14 sm:px-8 lg:col-span-5 lg:px-gutter lg:py-20">
            <Crumbs hub={hub} tone={light ? "ink" : "paper"} />
            <h1
              id="farben-topic"
              className={`t-title mt-10 ${
                light ? "text-ink" : "text-paper"
              }`}
            >
              {hub.title}
              {hub.emphasis ? ` ${hub.emphasis}` : ""}
            </h1>
            <p
              className={`t-lede mt-5 max-w-md ${light ? "text-ink/75" : "text-paper/85"}`}
            >
              {/* The CMS intro first; the line in the code is only a fallback. */}
              {hub.lede || hub.toneLine}
            </p>
          </div>
          <Frame
            src={hub.heroImage}
            alt={hub.heroAlt}
            className="aspect-[4/5] lg:col-span-7 lg:aspect-auto lg:min-h-[78vh]"
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        </div>
      </section>

      {/* Kitchens in this colour, one by one, each shown differently. */}
      {features.map((feature, index) => (
        <ProjectFeature key={feature.href} feature={feature} variant={index % 4} locale={hub.locale} />
      ))}

      <ColourProjects hub={hub} more={features.length > 0} />
      <section className="border-t border-line px-5 pt-16 sm:px-8 lg:px-gutter" aria-labelledby="farben-andere">
        <h2 id="farben-andere" className="t-section text-ink">
          {hub.locale === "en" ? "Other colours" : "Andere Farben"}
        </h2>
      </section>
      <div className="px-5 pt-10 pb-16 sm:px-8 lg:px-gutter">
        <SwatchField
          swatches={hub.swatches.filter((swatch) => !swatch.href.endsWith(`/${slug}`))}
          label={hub.locale === "en" ? "Other colours" : "Andere Farben"}
          locale={hub.locale}
        />
      </div>

      {/* The fixed texts at the end: the statement with its points, then the longer text. */}
      <section className="border-t border-line px-5 py-16 sm:px-8 lg:px-gutter lg:py-24" aria-labelledby="farben-wissen">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="farben-wissen" className="t-section text-ink">
              {hub.statement}
            </h2>
            {hub.statementNote ? (
              <p className="mt-6 max-w-sm font-sans text-[16px] leading-relaxed text-muted">{hub.statementNote}</p>
            ) : null}
          </div>
          {hub.branches.length ? (
            <ul className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
              {hub.branches.map((branch, index) => (
                <li key={`${branch.title}-${index}`} className="border-t border-line pt-5">
                  <h3 className="t-item text-ink">{branch.title}</h3>
                  <p className="mt-3 font-sans text-[16px] leading-relaxed text-muted">{branch.text}</p>
                  {branch.points.length ? (
                    <ul className="mt-2 space-y-1 font-sans text-[16px] leading-relaxed text-ink/80">
                      {branch.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
      {reading.length ? (
        <section className="grid gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-gutter lg:py-24" aria-labelledby="farben-lesen">
          <h2
            id="farben-lesen"
            className="t-section text-ink lg:col-span-4"
          >
            {hub.ueberschrift || hub.heroAlt}
          </h2>
          <div className="max-w-2xl space-y-6 lg:col-span-7 lg:col-start-6">
            {/* A line starting with "## " is a sub-heading, as in TopicReading. */}
            {reading.map((paragraph, index) =>
              paragraph.startsWith("## ") ? (
                <h3 key={index} className="t-item pt-4 text-ink">
                  {paragraph.slice(3)}
                </h3>
              ) : (
                <p key={index} className="font-sans text-[16px] leading-[1.7] text-ink/85">
                  {paragraph}
                </p>
              ),
            )}
          </div>
        </section>
      ) : (
        <TopicReading slug={slug} locale={hub.locale} cms={hub} />
      )}
      <PageGuide hub={hub} />
      <PageQuestions hub={hub} />
      <SoftClose hub={hub} />
    </main>
  );
}
