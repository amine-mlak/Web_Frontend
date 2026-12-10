import LocaleLink from "@/components/LocaleLink";
import CmsImage from "@/components/CmsImage";

export type WeltKarte = {
  slug: string;
  name: string;
  href: string;
  /** "Kollektion Pure ansehen". */
  button: string;
  /** A kitchen of the collection and a detail; one photo alone fills the whole frame. */
  photos: { src: string; alt: string }[];
};

/**
 * The collections side by side, after SieMatic's "Unsere Stilwelten" page: on a centred column
 * the size of the text above, each collection is a wide frame of two photos (a kitchen and a
 * detail), its name large in the serif, and one dark button. No hover effect, as there.
 */
export default function WeltenKarten({ cards, label }: { cards: WeltKarte[]; label: string }) {
  return (
    <section className="bg-paper px-5 pt-4 pb-24 sm:px-8 lg:pt-8 lg:pb-32" aria-label={label}>
      {/* SieMatic sets two cards on a 68rem column; three need a wider one to keep the card size. */}
      <ul className="mx-auto grid max-w-[80rem] gap-x-8 gap-y-14 md:grid-cols-3">
        {cards.map((card) => (
          <li key={card.slug}>
            <LocaleLink href={card.href} className="block" tabIndex={-1} aria-hidden>
              <span className="grid aspect-[2/1] grid-cols-2 overflow-hidden bg-karte">
                {card.photos.slice(0, 2).map((photo, index) => (
                  <span
                    key={photo.src}
                    className={`photo-mood relative block ${card.photos.length === 1 ? "col-span-2" : ""} ${index === 1 ? "" : ""}`}
                  >
                    <CmsImage src={photo.src} alt="" fill sizes="(max-width: 768px) 50vw, 210px" className="object-cover" />
                  </span>
                ))}
              </span>
            </LocaleLink>
            <h2 className="mt-6 font-serif text-[44px] leading-none font-normal text-ink lg:text-[52px]">
              <LocaleLink href={card.href}>{card.name}</LocaleLink>
            </h2>
            <LocaleLink
              href={card.href}
              className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 font-sans text-[15px] text-paper transition-colors hover:bg-black"
            >
              {card.button}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
