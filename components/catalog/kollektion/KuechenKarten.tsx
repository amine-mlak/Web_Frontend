import LocaleLink from "@/components/LocaleLink";
import { Frame } from "@/components/catalog/Frame";
import type { Project } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { projectArchive } from "@/lib/project-archive";
import { cn } from "@/lib/utils";

const SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";
const EYEBROW = "font-sans text-[11px] uppercase tracking-[3px] text-bronze";

/**
 * Reference kitchens in the card grid of /projekte (same card: photo 4:3, form and place, name,
 * materials and brands, Küchendesign), from the same data (lib/project-archive.ts). The collection
 * pill is left out: every card on a Kollektion page belongs to the collection already named.
 */
export default function KuechenKarten({ kitchens, locale }: { kitchens: Project[]; locale: Locale }) {
  const { houses } = projectArchive(kitchens, locale);
  const design = locale === "en" ? "Kitchen design:" : "Küchendesign:";
  return (
    <ul className="mt-9 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {houses.map((house) => (
        <li key={house.href}>
          <LocaleLink href={house.href} className="group block">
            <Frame src={house.image} srcSet={house.srcSet} alt={house.title} className="aspect-[4/3]" sizes={SIZES} />
            {house.kicker ? <span className={cn(EYEBROW, "mt-5 block")}>{house.kicker}</span> : null}
            <h3
              className={cn(
                "font-serif text-[22px] leading-[1.25] font-medium text-ink underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-ink/40",
                house.kicker ? "mt-1.5" : "mt-5",
              )}
            >
              {house.title}
            </h3>
            {house.facts ? <span className="mt-2 block font-sans text-[14px] leading-[1.6] font-light text-ink/85">{house.facts}</span> : null}
            {house.designer ? (
              <span className="mt-1.5 block font-sans text-[13px] font-light text-muted">
                {design} {house.designer}
              </span>
            ) : null}
          </LocaleLink>
        </li>
      ))}
    </ul>
  );
}
