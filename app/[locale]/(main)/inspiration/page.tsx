import type { Metadata } from "next";
import FotoWechsel from "@/components/beispiel/FotoWechsel";
import { Abschluss } from "@/components/beispiel/Rahmen";
import { body, eyebrow, h2, kursiv, wide } from "@/components/beispiel/stil";
import CmsImage from "@/components/CmsImage";
import InstagramFeed from "@/components/InstagramFeed";
import LocaleLink from "@/components/LocaleLink";
import { fetchProjects } from "@/lib/catalog-api";
import { projectHref } from "@/lib/catalog";
import { fetchInspiration } from "@/lib/inspiration";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 120;

/**
 * The inspiration page in the layout of BEER's template "BEER Inspiration". Words, picked kitchens
 * and films come from the CMS entry "Inspiration" (lib/inspiration.ts); photos are those of the
 * picked Referenzküchen.
 */
export async function generateMetadata(): Promise<Metadata> {
  const content = await fetchInspiration();
  return pageMetadata({
    title: "Inspiration für Ihre Küche | BEER Küchenmanufaktur",
    description: content.head.text,
    path: "/inspiration",
  });
}

const TONE = {
  hell: { panel: "#F7F5F1", color: "#141414" },
  dunkel: { panel: "#131311", color: "#F6F3EC" },
  greige: { panel: "#8E8578", color: "#FBF9F5" },
} as const;
const DOTS = ["#FDFCFA", "#8E8578", "#131311", "#C2A483"];

/** A film from the CMS, or a neutral field while there is none. */
function Film({ src, className }: { src?: string; className: string }) {
  if (src) {
    return <video src={src} className={`bg-[#EDEAE4] object-cover ${className}`} muted loop playsInline autoPlay preload="metadata" />;
  }
  return (
    <div className={`flex items-center justify-center bg-[#EDEAE4] ${className}`}>
      <span className="font-sans text-[11px] uppercase tracking-[3px] text-[#A39D92]">Bewegtbild folgt</span>
    </div>
  );
}

export default async function InspirationPage() {
  const [content, allProjects] = await Promise.all([fetchInspiration(), fetchProjects()]);
  const projects = allProjects.filter((project) => project.image);
  const bySlug = (slug: string) => projects.find((project) => project.slug === slug);

  const heroPhotos = content.headProjects.flatMap((slug) => {
    const project = bySlug(slug);
    if (!project) return [];
    // Some project titles still carry an old collection name ("Pure Nature").
    const alt = /pure nature/i.test(project.title) ? "Küche mit Eichenwand und langer grauer Insel" : project.title;
    return [{ src: wide(project.image), alt }];
  });
  if (!heroPhotos.length && projects[0]) heroPhotos.push({ src: wide(projects[0].image), alt: projects[0].title });
  const band = bySlug(content.bandProject) ?? projects[1];
  const ideas = content.ideas.flatMap((idea) => {
    const project = bySlug(idea.project);
    return project ? [{ ...idea, project }] : [];
  });
  const wrapMid = "mx-auto max-w-[1120px]";

  return (
    <main className="bg-paper">
      {/* Kopf: Fotos mit Textkarte */}
      <FotoWechsel fotos={heroPhotos}>
        <div className="relative flex h-full flex-col justify-end px-5 pb-7 md:px-12 md:pb-[84px]">
          <div className="max-w-[594px] self-start bg-[rgba(18,17,15,0.16)] px-[18px] py-5 backdrop-blur-[10px] backdrop-saturate-[1.05] md:px-7 md:py-7">
            {content.head.line ? (
              <p className="mb-3 font-sans text-[10px] uppercase tracking-[3px] text-[#F6F3EC] md:mb-[18px] md:text-[11px]">{content.head.line}</p>
            ) : null}
            <h1 className="mb-3 font-serif text-[32px] font-medium leading-[1.12] text-paper md:mb-4 md:text-[50px]">
              {content.head.title} {content.head.emphasis ? <em style={kursiv}>{content.head.emphasis}</em> : null}
            </h1>
            {content.head.text ? (
              <p className="mb-5 max-w-[500px] font-sans text-[15px] font-light leading-[1.7] text-[#F1EEE7] md:mb-7 md:text-[17px]">{content.head.text}</p>
            ) : null}
            <a href="#ideen" className="inline-block rounded-full bg-paper px-[26px] py-3 font-sans text-[14px] !text-ink transition-colors hover:bg-white">
              {content.head.button}
            </a>
          </div>
        </div>
      </FotoWechsel>

      {/* Inspiration in Bewegung */}
      <section id="ideen" className="scroll-mt-16 px-5 pt-20 md:px-12 md:pt-[110px]">
        <div className={wrapMid}>
          {content.motion.eyebrow ? <p className={`${eyebrow} mb-4`}>{content.motion.eyebrow}</p> : null}
          <h2 className={`${h2} mb-5 text-[32px] leading-[1.15] md:text-[42px]`}>
            {content.motion.title} {content.motion.emphasis ? <em style={kursiv}>{content.motion.emphasis}</em> : null}
          </h2>
          {content.motion.text ? <p className={`${body} max-w-[560px]`}>{content.motion.text}</p> : null}
          <Film src={content.films[0]} className="mt-10 aspect-[16/9] w-full" />
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((index) => (
              <Film key={index} src={content.films[index]} className="aspect-[16/10] w-full" />
            ))}
          </div>
        </div>
      </section>

      {/* Ein Foto über die ganze Breite */}
      {band ? (
        <section className="relative mt-20 aspect-[4/3] bg-karte sm:aspect-[2/1] md:mt-[120px]">
          <CmsImage src={wide(band.image)} alt={band.title} fill sizes="100vw" className="object-cover" />
        </section>
      ) : null}

      {/* Ideen */}
      {ideas.length ? (
        <section className="px-5 py-20 md:px-12 md:py-[110px]">
          <ul className={`${wrapMid} space-y-7`}>
            {ideas.map((idea) => (
              <li key={idea.title} className="grid min-h-[340px] md:grid-cols-2">
                <div className="relative min-h-[260px]">
                  <CmsImage src={wide(idea.project.image, 1280)} alt={idea.project.title} fill sizes="(min-width:768px) 560px, 100vw" className="object-cover" />
                </div>
                <div
                  className="flex flex-col items-center justify-center px-7 py-12 text-center md:px-12"
                  style={{ background: TONE[idea.tone].panel, color: TONE[idea.tone].color }}
                >
                  <h3 className="max-w-[340px] font-serif text-[26px] font-medium leading-[1.3] md:text-[30px]">{idea.title}</h3>
                  {idea.text ? <p className="mt-5 max-w-[340px] font-sans text-[15px] font-light leading-[1.7] opacity-90">{idea.text}</p> : null}
                  <LocaleLink
                    href={projectHref(idea.project.slug)}
                    className="mt-7 inline-block rounded-full bg-[rgba(253,252,250,0.86)] px-[22px] py-[9px] font-sans text-[13px] !text-ink transition-colors hover:bg-white"
                  >
                    Küche ansehen
                  </LocaleLink>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Gut zu wissen */}
      <section className="grid md:grid-cols-[1fr_2fr]">
        <div className="flex flex-col items-center justify-center gap-6 bg-espresso px-8 py-14 md:py-[120px]">
          <span className="block h-px w-14 bg-messing" aria-hidden />
          <p className="font-sans text-[11px] uppercase tracking-[3px] text-messing">Gut zu wissen</p>
          <div className="flex gap-3" aria-hidden>
            {DOTS.map((colour) => (
              <span key={colour} className="size-[26px] rounded-full" style={{ background: colour }} />
            ))}
          </div>
        </div>
        <figure className="flex flex-col justify-center bg-bronze-tafel px-7 py-14 text-[#FBF9F5] md:px-14 md:py-[120px]">
          <blockquote className="max-w-[640px] font-serif text-[24px] font-medium italic leading-[1.45] md:text-[30px]">„{content.quote}“</blockquote>
          {content.quoteSource ? <figcaption className="mt-6 font-sans text-[13px] tracking-[0.5px]">{content.quoteSource}</figcaption> : null}
        </figure>
      </section>

      {/* Fragen */}
      {content.questions.length ? (
        <section className="px-5 py-24 md:px-12 md:py-[120px]">
          <div className="mx-auto max-w-[760px]">
            <h2 className={`${h2} mb-10 text-[32px] md:mb-12 md:text-[42px]`}>
              {content.questionsTitle} {content.questionsEmphasis ? <em style={kursiv}>{content.questionsEmphasis}</em> : null}
            </h2>
            {content.questions.map((item) => (
              <details key={item.q} className="group border-t border-[#E5E1DA]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] font-sans text-[16px] text-ink [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span aria-hidden className="font-sans text-[18px] font-light text-bronze">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">–</span>
                  </span>
                </summary>
                <p className="pr-10 pb-6 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46]">{item.a}</p>
              </details>
            ))}
            <div className="border-t border-[#E5E1DA]" />
          </div>
        </section>
      ) : null}

      <Abschluss
        title={content.closing.title}
        emphasis={content.closing.emphasis}
        text={content.closing.text}
        href={content.closing.buttonHref}
        label={content.closing.buttonLabel}
      />

      {/* Instagram: the template shows it; BEER has been asked whether it stays (BEER-55). */}
      <InstagramFeed />
    </main>
  );
}
