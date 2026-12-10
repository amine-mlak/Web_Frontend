import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";

export type Kachel = { href: string; title: string; button: string; image: string; alt: string };

/**
 * Three wide photo tiles across the whole screen that end the page, after the three tiles at the
 * end of SieMatic's style world pages: the name in the serif at the top left, one dark button in
 * the middle. On phones the tiles lie under each other.
 */
export default function DreiKacheln({ tiles, label }: { tiles: Kachel[]; label: string }) {
  if (tiles.length === 0) {
    return null;
  }
  return (
    <nav aria-label={label} className="bg-paper">
      <ul className="grid md:grid-cols-3">
        {tiles.slice(0, 3).map((tile) => (
          <li key={tile.href}>
            <LocaleLink href={tile.href} className="group relative isolate flex aspect-[4/3] flex-col md:aspect-[5/4] lg:aspect-[3/2]">
              <span className="photo-mood absolute inset-0 -z-10 overflow-hidden">
                <CmsImage src={tile.image} alt={tile.alt} fill loading="lazy" sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              </span>
              <span className="absolute inset-0 -z-10 bg-black/25 transition-colors duration-300 group-hover:bg-black/35" aria-hidden />
              <span className="p-6 font-serif text-[28px] leading-none text-paper lg:p-8 lg:text-[32px]">{tile.title}</span>
              <span className="m-auto rounded-full bg-ink px-5 py-2.5 font-sans text-[15px] text-paper">{tile.button}</span>
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
