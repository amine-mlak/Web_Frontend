import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";

/**
 * One reference kitchen told in two staggered columns, after the project story on SieMatic's
 * style world pages: on a centred column, the kitchen's photo on the left with its name and text
 * beside it, and a second photo of the same kitchen lower down on the right.
 */
export default function KuechenGeschichte({
  title,
  text,
  href,
  more,
  photo,
  detail,
}: {
  title: string;
  text: string;
  href: string;
  /** "Zur Küche". */
  more: string;
  photo: { src: string; srcSet?: string; alt: string };
  detail?: { src: string; srcSet?: string; alt: string };
}) {
  return (
    <section className="bg-paper px-5 py-24 sm:px-8 lg:py-36" aria-labelledby="kuechen-geschichte">
      <div className="mx-auto grid max-w-[68rem] gap-x-8 gap-y-10 md:grid-cols-2">
        <Frame
          src={photo.src}
          srcSet={photo.srcSet}
          alt={photo.alt}
          className="aspect-[4/3] md:aspect-[5/4]"
          sizes="(max-width: 768px) 100vw, 34rem"
        />
        <div className="md:pt-2">
          <h2 id="kuechen-geschichte" className="font-serif text-[30px] leading-[1.2] font-normal text-ink lg:text-[34px]">
            <LocaleLink href={href}>{title}</LocaleLink>
          </h2>
          {text ? <p className="mt-6 max-w-md font-sans text-[17px] leading-[1.7] font-light text-ink/85">{text}</p> : null}
          <LocaleLink
            href={href}
            className="mt-8 inline-block rounded-full bg-ink px-5 py-2.5 font-sans text-[15px] text-paper transition-colors hover:bg-black"
          >
            {more}
          </LocaleLink>
        </div>
        {detail ? (
          <Frame
            src={detail.src}
            srcSet={detail.srcSet}
            alt={detail.alt}
            className="aspect-[4/3] md:col-start-2 md:-mt-4"
            sizes="(max-width: 768px) 100vw, 34rem"
          />
        ) : null}
      </div>
    </section>
  );
}
