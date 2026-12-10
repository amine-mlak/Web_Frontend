import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import PageEnd from "@/components/catalog/PageEnd";
import Questions from "@/components/catalog/Questions";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import StileHero from "@/components/catalog/clusters/stile/StileHero";
import StileReferences, { type StileKitchen } from "@/components/catalog/clusters/stile/StileReferences";
import StileReveal from "@/components/catalog/clusters/stile/StileReveal";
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
    all: "Alle",
    worlds: "Weitere Küchenwelten",
  },
  en: {
    open: (name: string) => `See ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    kitchen: "See the kitchen",
    houses: "Kitchens from our references",
    allProjects: "All references",
    all: "All",
    worlds: "More kitchen worlds",
  },
} as const;

/**
 * The Küchenstile overview (v3, 10 Dec 2026, built from references, see
 * docs/internal/design-refs-stile-2026-12-10.md):
 * 1. Title, then a photo that opens to the full width while scrolling; on it the sub-menu, the
 *    seven styles as the quiet buttons of /geraete (Christian Beer, 3 and 5 Dec 2026).
 * 2. The seven styles: their texts scroll past one photo panel that stays and cross-fades.
 * 3. The reference kitchens built in these styles: a list to filter by style, the photo beside
 *    the pointer.
 * 4. The page's sentence on dark ground, the questions and the page end.
 * Everything comes from the hub, the styles' entries and the references.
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
  const take = (candidates: (string | undefined)[]) => {
    const photo = candidates.find((src) => src && !used.has(photoKey(src))) || candidates.find(Boolean) || "";
    if (photo) used.add(photoKey(photo));
    return photo;
  };
  const kitchenOf = (photo: string) => {
    const project = projects.find((item) => photo && item.image && photoKey(item.image) === photoKey(photo));
    return project ? { href: `/projekte/${project.slug}`, title: project.title } : undefined;
  };

  const entries = hub.branches.flatMap((branch) => {
    if (!branch.href) return [];
    const slug = branch.href.split("/").pop() ?? "";
    const topic = topics.find((item) => item.slug === slug);
    // The entry's own texts, only when they are written in the page's language.
    const own = topic && (!topic.contentLocale || topic.contentLocale === hub.locale) ? topic : undefined;
    const tagged = projects.filter((project) => project.image && project.topics.some((item) => item.slug === slug));
    return [{ slug, href: branch.href, branch, topic, own, tagged }];
  });

  // Each style has two photos: one for the hero, another for its place in the list of styles.
  // No photo twice on the page.
  const heroStyles = entries.map((entry) => {
    const photo = take([entry.branch.cover, entry.branch.image, entry.topic?.blocks?.head?.photo?.src]);
    return { href: entry.href, title: entry.branch.title, photo, alt: entry.branch.alt || entry.branch.title, kitchen: kitchenOf(photo) };
  });
  const revealStyles = entries.map((entry) => {
    const photo = take([entry.topic?.blocks?.head?.photo?.src, entry.branch.image, entry.branch.cover, ...entry.tagged.map((item) => item.image)]);
    return {
      href: entry.href,
      title: entry.branch.title,
      text: entry.branch.text,
      statement: entry.own?.blocks?.statement?.text,
      facts: entry.own?.blocks?.facts?.rows ?? [],
      photo,
      alt: entry.branch.alt || entry.branch.title,
      kitchen: kitchenOf(photo),
      more: copy.open(entry.branch.title),
    };
  });

  // The reference kitchens built in these styles, each once, with the styles it belongs to. Taken
  // in turns from the styles, so the list does not start with one style only.
  const kitchens: StileKitchen[] = [];
  const longest = Math.max(0, ...entries.map((entry) => entry.tagged.length));
  const turns = Array.from({ length: longest }, (_, at) => entries.flatMap((entry) => (entry.tagged[at] ? [{ entry, project: entry.tagged[at] }] : []))).flat();
  for (const { entry, project } of turns) {
    const href = `/projekte/${project.slug}`;
    const known = kitchens.find((item) => item.href === href);
    if (known) {
      known.styles.push(entry.href);
    } else {
      kitchens.push({ href, title: project.title, place: project.place, image: project.image, srcSet: project.srcSet, styles: [entry.href] });
    }
  }

  const crumbs = hub.crumbs?.length ? hub.crumbs : [{ href: hub.parentHref ?? "/kuechen", label: hub.parentLabel ?? "" }];

  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd path={path} name={hub.title} description={hub.lede} items={hub.branches} locale={hub.locale} />

      {/* 1. Title and the photo that opens, with the sub-menu on it. */}
      <section aria-labelledby="stile-hero">
        <div className="px-5 pt-8 pb-10 sm:px-8 lg:px-gutter lg:pt-12 lg:pb-14">
          <Breadcrumbs items={crumbs} current={hub.title} locale={hub.locale} tone="ink" />
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h1 id="stile-hero" className="t-display lg:col-span-7">
              {hub.emphasis ? `${hub.title} ${hub.emphasis}` : hub.title}
            </h1>
            <div className="lg:col-span-5">
              {hub.lede ? <p className="t-lede text-muted">{hub.lede}</p> : null}
              <CtaPair href={hub.ctaHref} label={hub.ctaLabel} locale={hub.locale} className="mt-7" />
            </div>
          </div>
        </div>
        <StileHero styles={heroStyles} kitchenLabel={copy.kitchen} />
      </section>

      {/* 2. The seven styles. */}
      <section className="mt-16 lg:mt-24" aria-label={hub.title}>
        <StileReveal styles={revealStyles} kitchenLabel={copy.kitchen} />
      </section>

      {/* 3. The reference kitchens. */}
      <StileReferences
        title={copy.houses}
        kitchens={kitchens}
        styles={entries.map((entry) => ({ href: entry.href, title: entry.branch.title }))}
        all={copy.all}
        more={{ href: "/projekte", label: copy.allProjects }}
      />

      {/* 4. The page's sentence on dark ground, the questions, the page end. */}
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
