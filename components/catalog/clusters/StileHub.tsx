import CtaPair from "@/components/CtaPair";
import LocaleLink from "@/components/LocaleLink";
import CollectionJsonLd from "@/components/catalog/CollectionJsonLd";
import { Frame } from "@/components/catalog/Frame";
import Questions from "@/components/catalog/Questions";
import { Breadcrumbs } from "@/components/catalog/clusters/parts";
import css from "@/components/catalog/clusters/stile/stile.module.css";
import type { KitchenTopic, Project } from "@/lib/catalog";
import type { PresentedCluster } from "@/lib/collection-clusters";
import { pageDepth } from "@/lib/page-depth";
import { cn, photoKey } from "@/lib/utils";

const COPY = {
  de: {
    open: (name: string) => `${name} ansehen`,
    houses: "Küchen aus unseren Referenzen",
    allProjects: "Alle Referenzen",
    worlds: "Weitere Küchenwelten",
  },
  en: {
    open: (name: string) => `See ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    houses: "Kitchens from our references",
    allProjects: "All references",
    worlds: "More kitchen worlds",
  },
} as const;

type Photo = { src: string; alt: string };

/**
 * The Küchenstile overview (v4, 10 Dec 2026), built after SieMatic's style pages; the section list
 * with each SieMatic reference is in docs/internal/design-refs-stile-2026-12-10.md.
 * 1. Opener: three photos side by side, the page name on the middle one (SieMatic PURE).
 * 2. Intro: the lead sentence large, the two main buttons (SieMatic PURE intro).
 * 3. Sub-menu: the seven styles as the quiet buttons of /geraete, under the intro (Christian Beer;
 *    placed where SieMatic's Küchen page has its product-line row).
 * 4. The seven styles: each a pair of photos with its name and a pill (SieMatic Stilwelten).
 * 5. The page's sentence, large and centred (SieMatic PURE).
 * 6. Reference kitchens in a changing rhythm (SieMatic Inspiration Homes).
 * 7. Questions, 8. dark closing photo and the page-end tiles (SieMatic Küchen ending).
 * Texts come from the hub, the styles' entries and the references.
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

  // No photo twice on the page: each place takes the first of its candidates that is still free.
  const used = new Set<string>();
  const take = (candidates: (string | undefined)[], alt: string): Photo | null => {
    const src = candidates.find((item) => item && !used.has(photoKey(item)));
    if (!src) return null;
    used.add(photoKey(src));
    return { src, alt };
  };

  const entries = hub.branches.flatMap((branch) => {
    if (!branch.href) return [];
    const slug = branch.href.split("/").pop() ?? "";
    const topic = topics.find((item) => item.slug === slug);
    const tagged = projects.filter((project) => project.image && project.topics.some((item) => item.slug === slug));
    return [{ slug, href: branch.href, title: branch.title, alt: branch.alt || branch.title, branch, topic, tagged }];
  });

  // 1. The opener: the page's room photo, then two styles' photos.
  const opener = [
    take([hub.heroImage], hub.heroAlt || hub.title),
    take([entries[1]?.branch.cover, entries[1]?.branch.image], entries[1]?.alt ?? hub.title),
    take([entries[4]?.branch.cover, entries[4]?.branch.image], entries[4]?.alt ?? hub.title),
  ];

  // 4. Each style: two photos, the room and a second view (its entry's photos, then its kitchens).
  const worlds = entries.map((entry) => {
    const pool = [entry.branch.cover, entry.branch.image, entry.topic?.blocks?.head?.photo?.src, ...entry.tagged.map((item) => item.image)];
    const first = take(pool, entry.alt);
    const second = take(pool, entry.alt);
    return { ...entry, photos: [first, second].filter((photo): photo is Photo => Boolean(photo)) };
  });

  // 6. Reference kitchens, taken in turns from the styles, each once, with a photo not used above.
  const homes: { href: string; title: string; place?: string; styles: string[]; photo: Photo; detail: Photo | null }[] = [];
  const longest = Math.max(0, ...entries.map((entry) => entry.tagged.length));
  for (let at = 0; at < longest && homes.length < 4; at++) {
    for (const entry of entries) {
      const project = entry.tagged[at];
      if (!project || homes.length >= 4) continue;
      const href = `/projekte/${project.slug}`;
      const known = homes.find((item) => item.href === href);
      if (known) {
        if (!known.styles.includes(entry.title)) known.styles.push(entry.title);
        continue;
      }
      const photo = take([project.image], project.title);
      if (photo) {
        const detail = take(project.gallery.map((frame) => frame.src), project.title);
        homes.push({ href, title: project.title, place: project.place, styles: [entry.title], photo, detail });
      }
    }
  }

  const crumbs = hub.crumbs?.length ? hub.crumbs : [{ href: hub.parentHref ?? "/kuechen", label: hub.parentLabel ?? "" }];

  return (
    <main className="bg-paper text-ink">
      <CollectionJsonLd path={path} name={hub.title} description={hub.lede} items={hub.branches} locale={hub.locale} />

      {/* 1. Opener: room | name on the middle photo | third photo. */}
      <section className={cn(css.opener, "grid grid-cols-2 gap-px bg-paper lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]")} aria-labelledby="stile-title">
        {opener[0] ? (
          <Frame src={opener[0].src} alt={opener[0].alt} className={cn(css.openerRoom, "col-span-2 lg:col-span-1")} sizes="(max-width: 1024px) 100vw, 50vw" priority drift />
        ) : null}
        <div className={cn(css.openerSide, "relative")}>
          {opener[1] ? <Frame src={opener[1].src} alt={opener[1].alt} className="absolute inset-0" sizes="(max-width: 1024px) 50vw, 25vw" eager drift /> : null}
          <span className={css.openerShade} aria-hidden />
          <h1 id="stile-title" className="absolute inset-x-3 top-1/2 z-[1] -translate-y-1/2 text-center font-serif text-[clamp(18px,4.8vw,26px)] leading-none font-medium tracking-[0.04em] text-paper uppercase lg:text-[clamp(26px,2.3vw,38px)] lg:tracking-[0.06em]">
            {hub.title}
          </h1>
        </div>
        {opener[2] ? (
          <Frame src={opener[2].src} alt={opener[2].alt} className={css.openerSide} sizes="(max-width: 1024px) 50vw, 25vw" eager drift />
        ) : null}
      </section>

      {/* 2. Intro and 3. the sub-menu under it. */}
      <section className="px-5 pt-12 pb-16 sm:px-8 lg:px-gutter lg:pt-14 lg:pb-28">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-9 lg:col-start-2">
            <Breadcrumbs items={crumbs} current={hub.title} locale={hub.locale} tone="ink" />
            {hub.lede ? (
              <p data-rise="" className="mt-8 font-serif text-[clamp(30px,4vw,60px)] leading-[1.1] font-medium text-ink">
                {hub.lede}
              </p>
            ) : null}
            <CtaPair href={hub.ctaHref} label={hub.ctaLabel} locale={hub.locale} className="mt-9" />
            <nav className="mt-14 border-t border-line pt-8" aria-label={hub.title}>
              <ul className="flex flex-wrap gap-2">
                {entries.map((entry) => (
                  <li key={entry.href}>
                    <LocaleLink
                      href={entry.href}
                      className="inline-flex items-center rounded-full border border-ink/25 px-4 py-1.5 font-sans text-[15px] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      {entry.title}
                    </LocaleLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {/* 4. The seven styles: a pair of photos, the name, one pill. */}
      <section className="px-5 pb-20 sm:px-8 lg:px-gutter lg:pb-32" aria-label={hub.title}>
        <ul className="mx-auto grid max-w-[70rem] gap-x-10 gap-y-16 md:grid-cols-2 lg:gap-x-14 lg:gap-y-24">
          {worlds.map((world) => (
            <li key={world.href}>
              <LocaleLink href={world.href} className="grid grid-cols-2 gap-px" tabIndex={-1} aria-hidden>
                {world.photos.map((photo) => (
                  <Frame key={photo.src} src={photo.src} alt="" className="aspect-square" sizes="(max-width: 768px) 50vw, 28vw" drift />
                ))}
              </LocaleLink>
              <h2 data-rise="" className="mt-6 font-serif text-[clamp(28px,3.4vw,50px)] leading-[1.05] font-medium tracking-[0.03em] text-ink uppercase">
                <LocaleLink href={world.href}>{world.title}</LocaleLink>
              </h2>
              <LocaleLink href={world.href} className="pill pill-primary mt-5 !px-5 !py-2 !text-[14px]">
                {copy.open(world.title)}
              </LocaleLink>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. The page's sentence, large and centred. */}
      {hub.statement ? (
        <section className="border-t border-line px-5 py-24 text-center sm:px-8 lg:px-gutter lg:py-40">
          <p data-rise="" className="mx-auto max-w-[58rem] font-serif text-[clamp(30px,3.6vw,56px)] leading-[1.15] font-medium text-ink">
            {hub.statement}
          </p>
          {hub.statementNote ? <p className="mx-auto mt-8 max-w-xl font-sans text-[16px] leading-relaxed text-muted">{hub.statementNote}</p> : null}
        </section>
      ) : null}

      {/* 6. Reference kitchens in a changing rhythm. */}
      {homes.length ? (
        <section className="border-t border-line px-5 py-20 sm:px-8 lg:px-gutter lg:py-32" aria-labelledby="stile-homes">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id="stile-homes" data-rise="" className="t-section text-ink">
              {copy.houses}
            </h2>
            <LocaleLink href="/projekte" className="btn-quiet">
              {copy.allProjects}
            </LocaleLink>
          </div>
          {/* As SieMatic Homes: each kitchen a large photo and, beside it, a smaller second photo with
              the name and its style under it; the sides swap from one kitchen to the next. */}
          <ul className="mt-14 space-y-20 lg:mt-20 lg:space-y-28">
            {homes.map((home, index) => {
              const flip = index % 2 === 1;
              return (
                <li key={home.href}>
                  <LocaleLink href={home.href} className="group grid gap-6 lg:grid-cols-12 lg:gap-x-8">
                    <Frame
                      src={home.photo.src}
                      alt={home.photo.alt}
                      className={cn("aspect-[4/3] lg:col-span-7", flip && "lg:order-2 lg:col-start-6")}
                      sizes="(max-width: 1024px) 100vw, 56vw"
                      drift
                    />
                    <span className={cn("flex flex-col gap-6 lg:col-span-4", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9", "lg:pt-[18%]")}>
                      {home.detail ? (
                        <Frame src={home.detail.src} alt={home.detail.alt} className="hidden aspect-[4/3] lg:block" sizes="28vw" drift />
                      ) : null}
                      <span className="block">
                        <span className="block font-serif text-[clamp(26px,2.4vw,38px)] leading-[1.1] font-medium text-ink group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[6px]">
                          {home.title}
                        </span>
                        <span className="mt-3 block font-sans text-[16px] text-muted">
                          {home.styles.join(", ")}
                          {home.place ? ` · ${home.place}` : ""}
                        </span>
                      </span>
                    </span>
                  </LocaleLink>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <Questions slugs={depth?.questions} theme={depth?.theme ?? "stile"} title={hub.title} locale={hub.locale} limit={5} />

      {/* 8. As SieMatic's Küchen ending: one dark band with the closing line and the buttons, then
          large photo tiles to the related kitchen pages. */}
      <section className="bg-nacht px-5 pt-20 pb-16 text-paper sm:px-8 lg:px-gutter lg:pt-28 lg:pb-24" aria-labelledby="stile-close">
        <h2 id="stile-close" data-rise="" className="max-w-3xl font-serif text-[clamp(32px,3.8vw,58px)] leading-[1.1] font-medium text-paper">
          {hub.closeTitle}
        </h2>
        {hub.closeText ? <p className="mt-6 max-w-xl font-sans text-[17px] leading-relaxed text-paper/80">{hub.closeText}</p> : null}
        <CtaPair href={hub.ctaHref} label={hub.ctaLabel} locale={hub.locale} tone="image" className="mt-9" />
        {hub.siblings.length ? (
          <nav className="mt-16 lg:mt-20" aria-label={copy.worlds}>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {hub.siblings
                .filter((sibling) => sibling.image)
                .slice(0, 4)
                .map((sibling) => (
                  <li key={sibling.href}>
                    <LocaleLink href={sibling.href} className="group block">
                      <Frame src={sibling.image} alt="" className="aspect-[4/5]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                      <span className="mt-4 block font-serif text-[26px] leading-tight text-paper group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[6px]">
                        {sibling.title}
                      </span>
                      {sibling.text ? <span className="mt-1 block font-sans text-[15px] text-paper/70">{sibling.text}</span> : null}
                    </LocaleLink>
                  </li>
                ))}
            </ul>
          </nav>
        ) : null}
      </section>
    </main>
  );
}
