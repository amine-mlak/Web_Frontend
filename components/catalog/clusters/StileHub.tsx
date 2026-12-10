import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import OpeningPhotos from "@/components/catalog/OpeningPhotos";
import PageEnd from "@/components/catalog/PageEnd";
import Questions from "@/components/catalog/Questions";
import { SchemeChoices, SchemeHead, SchemeNoteLink, SchemePanel } from "@/components/catalog/Scheme";
import { StatementBand } from "@/components/catalog/collections/parts";
import { HouseLine } from "@/components/catalog/clusters/parts";
import type { KitchenTopic, Project } from "@/lib/catalog";
import type { PresentedCluster } from "@/lib/collection-clusters";
import { pageDepth } from "@/lib/page-depth";
import { photoKey } from "@/lib/utils";

const COPY = {
  de: {
    open: (name: string) => `${name} ansehen`,
    choose: "Was zur Wahl steht",
    kitchen: "Zur Küche",
    houses: "Küchen aus unseren Referenzen",
    allProjects: "Alle Referenzen",
    worlds: "Weitere Küchenwelten",
  },
  en: {
    open: (name: string) => `See ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    choose: "What there is to choose from",
    kitchen: "See the kitchen",
    houses: "Kitchens from our references",
    allProjects: "All references",
    worlds: "More kitchen worlds",
  },
} as const;

/**
 * The Küchenstile overview in the page scheme of /geraete (Christian Beer, 5 Dec 2026: "Das
 * gleiche Schema bitte auch bei Küchenstile"): each style a photo strip that opens with its text
 * and quiet buttons to its page and two of its kitchens; under the photos the title, then every
 * style with its key sentence and key facts. Everything comes from the styles' entries.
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
      .slice(0, 2);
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
            ...style.kitchens.map((kitchen) => ({ href: `/projekte/${kitchen.slug}`, label: kitchen.title, wide: true })),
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
      <OpeningPhotos photos={photos} label={hub.title} />

      <SchemeHead
        id="stile-hero"
        title={hub.emphasis ? `${hub.title} ${hub.emphasis}` : hub.title}
        lede={hub.lede}
        cta={{ href: hub.ctaHref, label: hub.ctaLabel }}
        locale={hub.locale}
        crumbs={{ items: hub.crumbs?.length ? hub.crumbs : [{ href: hub.parentHref ?? "/kuechen", label: hub.parentLabel ?? "" }], current: hub.title }}
      />

      <SchemeChoices
        id="stile-wahl"
        title={copy.choose}
        items={styles.map((style) => ({
          href: style.href,
          title: style.branch.title,
          text: style.branch.text,
          note: style.statement,
          facts: style.facts,
          more: copy.open(style.branch.title),
        }))}
      />

      <HouseLine houses={hub.houses} title={copy.houses} more={{ href: "/projekte", label: copy.allProjects }} />

      <StatementBand statement={hub.statement} note={hub.statementNote} />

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
