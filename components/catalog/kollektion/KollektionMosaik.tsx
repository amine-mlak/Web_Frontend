import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import type { Project } from "@/lib/catalog";
import { photoKey } from "@/lib/utils";

type Detail = { src: string; srcSet?: string; alt: string; href: string; kitchen: string };

/**
 * Details from the collection's kitchens, large and in different sizes: one photo from the
 * gallery of each kitchen, never its cover (the row above shows that). The large photo drifts
 * slowly while the page scrolls. Each photo names its kitchen and leads to it.
 */
export default function KollektionMosaik({ kitchens, label }: { kitchens: Project[]; label: string }) {
  const used = new Set<string>();
  const details: Detail[] = [];
  for (const kitchen of kitchens) {
    const photo = (kitchen.bildergalerie ?? []).find(
      (frame) => photoKey(frame.src) !== photoKey(kitchen.image) && !used.has(photoKey(frame.src)) && !frame.portrait,
    );
    if (!photo) continue;
    used.add(photoKey(photo.src));
    details.push({ ...photo, href: `/projekte/${kitchen.slug}`, kitchen: kitchen.title });
    if (details.length === 5) break;
  }
  if (details.length < 3) {
    return null;
  }
  // The grid is made for three or five photos.
  const shown = details.length >= 5 ? details : details.slice(0, 3);

  // Large on the left over two rows, two beside it; the last two share a row below.
  const span = ["sm:col-span-2 lg:col-span-7 lg:row-span-2", "lg:col-span-5", "lg:col-span-5", "lg:col-span-6", "lg:col-span-6"];
  const ratio = [
    "aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[32rem]",
    "aspect-[4/3]",
    "aspect-[4/3]",
    "aspect-[16/10]",
    "aspect-[16/10]",
  ];

  return (
    <section className="bg-paper px-5 pb-20 sm:px-8 lg:px-gutter lg:pb-28" aria-label={label}>
      <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-8">
        {shown.map((detail, index) => (
          <li
            key={detail.src}
            className={`flex flex-col ${span[index]}`}
          >
            <LocaleLink href={detail.href} className="group flex flex-1 flex-col">
              <Frame
                src={detail.src}
                srcSet={detail.srcSet}
                alt={detail.alt}
                className={`flex-1 ${ratio[index]}`}
                imgClassName="transition-opacity duration-300 group-hover:opacity-90"
                sizes={index === 0 ? "(max-width: 1024px) 100vw, 58vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 42vw"}
                drift={index === 0}
              />
              <span className="mt-3 font-sans text-[14px] text-muted group-hover:text-ink">{detail.kitchen}</span>
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
