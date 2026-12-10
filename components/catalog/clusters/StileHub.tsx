import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import PageEnd from "@/components/catalog/PageEnd";
import Questions from "@/components/catalog/Questions";
import { SchemeHead, SchemeNoteLink, SchemePanel } from "@/components/catalog/Scheme";
import ChapterStack from "@/components/catalog/clusters/ChapterStack";
import StileChapter from "@/components/catalog/clusters/StileChapter";
import stileCss from "@/components/catalog/clusters/stile.module.css";
import LocaleLink from "@/components/LocaleLink";
import { HouseLine } from "@/components/catalog/clusters/parts";
import type { KitchenTopic, Project } from "@/lib/catalog";
import type { PresentedCluster } from "@/lib/collection-clusters";
import { pageDepth } from "@/lib/page-depth";
import { photoKey } from "@/lib/utils";

const COPY = {
  de: {
    open: (name: string) => `${name} ansehen`,
    kitchen: "Zur Küche",
    houses: "Küchen aus unseren Referenzen",
    allProjects: "Alle Referenzen",
    worlds: "Weitere Küchenwelten",
  },
  en: {
    open: (name: string) => `See ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    kitchen: "See the kitchen",
    houses: "Kitchens from our references",
    allProjects: "All references",
    worlds: "More kitchen worlds",
  },
} as const;

/**
 * The Küchenstile overview. On top the sub-menu of /geraete (Christian Beer, 3 and 5 Dec 2026):
 * each style a photo strip that opens with its text and quiet buttons, then the title. Below, each
 * style has a chapter of its own (ST-1, approved 24 Nov 2026): its photo large, what the style is,
 * its key facts and up to three kitchens from the references built in it; pointing at one lays its
 * photo over the style's. On wide screens a chapter stays in place while the next one slides over
 * it (ChapterStack). Everything comes from the styles' entries and the references.
 */
export default function StileHub({
  hub,
  topics,
  projects,
  path,
}: {
  hub: PresentedCluster;
  topics: KitchenTopic[];
  projects: Project[];
  path: string;
}) {
  const copy = COPY[hub.locale === "en" ? "en" : "de"];
  const depth = pageDepth(path);
  const used = new Set<string>();
  const unused = (src?: string) => Boolean(src && !used.has(photoKey(src)));

  const styles = hub.branches.flatMap((branch) => {
    if (!branch.href) {
      return [];
    }
    const slug = branch.href.split("/").pop() ?? "";
    const topic = topics.find((item) => item.slug === slug);
    // The entry's own texts, only when they are written in the page's language.
    const own = topic && (!topic.contentLocale || topic.contentLocale === hub.locale) ? topic : undefined;
    // No photo twice on the page: each style takes the first of its photos that is still free.
    const photo =
      [branch.cover, branch.image, topic?.blocks?.head?.photo?.src].find(unused) || branch.cover || branch.image || "";
    if (photo) {
      used.add(photoKey(photo));
    }
    // The kitchen the photo shows, if it is one of the references.
    const source = projects.find((project) => photo && photoKey(project.image) === photoKey(photo));
    const kitchens = projects
      .filter((project) => project.image && project !== source && project.topics.some((item) => item.slug === slug))
      .slice(0, 3);
    return [
      {
        slug,
        href: branch.href,
        branch,
        photo,
        source,
        kitchens,
        statement: own?.blocks?.statement?.text,
        facts: own?.blocks?.facts?.rows ?? [],
      },
    ];
  });

  // Kitchens the chapters show already; the references row below brings others.
  const shownKitchens = new Set(styles.flatMap((style) => style.kitchens.map((kitchen) => `/projekte/${kitchen.slug}`)));

  const photos = styles
    .filter((style) => style.photo)
    .map((style) => ({
      id: style.slug,
      title: style.branch.title,
      image: { src: style.photo, alt: style.branch.alt || style.branch.title },
      panel: (
        <SchemePanel
          title={style.branch.title}
          href={style.href}
          text={style.branch.text}
          links={[
            { href: style.href, label: copy.open(style.branch.title) },
            ...style.kitchens.slice(0, 2).map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, label: kitchen.title, wide: true })),
          ]}
          noteWide
          note={
            style.source ? (
              <SchemeNoteLink href={`/projekte/${style.source.slug}`}>
                {copy.kitchen}: {style.source.title}
              </SchemeNoteLink>
            ) : null
          }
        />
      ),
    }));

  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd path={path} name={hub.title} description={hub.lede} items={hub.branches} locale={hub.locale} />
      <div className={stileCss.strips}>
        <OpeningPhotos photos={photos} label={hub.title} />
      </div>

      <SchemeHead
        id="stile-hero"
        title={hub.emphasis ? `${hub.title} ${hub.emphasis}` : hub.title}
        lede={hub.lede}
        cta={{ href: hub.ctaHref, label: hub.ctaLabel }}
        locale={hub.locale}
        crumbs={{ items: hub.crumbs?.length ? hub.crumbs : [{ href: hub.parentHref ?? "/kuechen", label: hub.parentLabel ?? "" }], current: hub.title }}
      />

      <ChapterStack>
        {styles.map((style, index) => (
          <StileChapter
            key={style.href}
            index={index}
            title={style.branch.title}
            href={style.href}
            photo={style.photo}
            alt={style.branch.alt || style.branch.title}
            photoKitchen={style.source ? { href: `/projekte/${style.source.slug}`, title: style.source.title } : undefined}
            text={style.branch.text}
            statement={style.statement}
            facts={style.facts}
            kitchens={style.kitchens.map((kitchen) => ({
              href: `/projekte/${kitchen.slug}`,
              title: kitchen.title,
              place: kitchen.place,
              image: kitchen.image,
              srcSet: kitchen.srcSet,
            }))}
            kitchensTitle={copy.houses}
            kitchenLabel={copy.kitchen}
            more={copy.open(style.branch.title)}
            flip={index % 2 === 1}
            first={index === 0}
          />
        ))}
      </ChapterStack>

      <HouseLine houses={hub.houses.filter((house) => !shownKitchens.has(house.href))} title={copy.houses} more={{ href: "/projekte", label: copy.allProjects }} />

      {/* After the bright chapters a dark band: the page's sentence, and the way to every reference. */}
      {hub.statement ? (
        <section className="bg-nacht px-5 py-16 text-paper sm:px-8 lg:px-gutter lg:py-28">
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
            <p className="t-lead text-paper lg:col-span-7">{hub.statement}</p>
            <div className="lg:col-span-4 lg:col-start-9">
              {hub.statementNote ? <p className="max-w-md font-sans text-[16px] leading-relaxed text-paper/70">{hub.statementNote}</p> : null}
              <LocaleLink
                href="/projekte"
                className="mt-6 inline-flex items-center gap-2 border-b border-messing pb-1 font-sans text-[15px] text-paper transition-colors hover:text-messing"
              >
                {copy.allProjects} <span aria-hidden="true">→</span>
              </LocaleLink>
            </div>
          </div>
        </section>
      ) : null}

      <Questions slugs={depth?.questions} theme={depth?.theme ?? "stile"} title={hub.title} locale={hub.locale} limit={5} />

      <PageEnd
        title={hub.closeTitle}
        text={hub.closeText}
        primary={{ href: hub.ctaHref, label: hub.ctaLabel }}
        tiles={hub.siblings.map((sibling) => ({ href: sibling.href, title: sibling.title, text: sibling.text, image: sibling.image }))}
        tilesTitle={copy.worlds}
        locale={hub.locale}
      />
    </main>
  );
}
