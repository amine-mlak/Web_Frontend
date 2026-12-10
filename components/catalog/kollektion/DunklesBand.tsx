import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";

/**
 * The planner on dark ground, after the black planning band on SieMatic's style world pages: on
 * a centred column a photo on the left, the heading, text and one outlined button on the right.
 * Texts: the start page's planner block in the CMS.
 */
export default function DunklesBand({
  title,
  text,
  button,
  photo,
}: {
  title: string;
  text?: string;
  button: { href: string; label: string };
  photo?: { src: string; alt: string };
}) {
  return (
    <section className="bg-black px-5 py-20 text-paper sm:px-8 lg:py-28" aria-labelledby="dunkles-band">
      <div className="mx-auto grid max-w-[68rem] gap-x-8 gap-y-10 md:grid-cols-2 md:items-center">
        {photo ? (
          <Frame src={photo.src} alt={photo.alt} className="aspect-[4/3]" sizes="(max-width: 768px) 100vw, 34rem" />
        ) : null}
        <div>
          <h2 id="dunkles-band" className="font-serif text-[32px] leading-[1.2] font-normal lg:text-[38px]">
            {title}
          </h2>
          {text ? <p className="mt-5 max-w-md font-sans text-[16px] leading-[1.7] text-paper/80">{text}</p> : null}
          <LocaleLink
            href={button.href}
            className="mt-8 inline-block rounded-full border border-paper px-5 py-2.5 font-sans text-[15px] text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            {button.label}
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}
