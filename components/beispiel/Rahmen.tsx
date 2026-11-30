import ClickMenu from "@/components/beispiel/ClickMenu";
import { FloatingCta } from "@/components/beispiel/StartseiteMotion";
import CmsImage from "@/components/CmsImage";
import FooterRegions from "@/components/FooterRegions";
import LocaleLink from "@/components/LocaleLink";
import SiteHeader from "@/components/SiteHeader";
import { PLANNER_HREF, TERMIN_HREF, ctaHref } from "@/lib/cta";
import type { SocialIcon } from "@/lib/footer";
import { menuPanels } from "@/lib/navigation";
import { fetchFooter, fetchHeader } from "@/lib/strapi";

/**
 * Header of the example pages: the site's menu in the form of BEER's templates. Always white,
 * only "Küchen" opens; in that menu the outdoor photo gives way to the planner.
 */
export async function BeispielHeader({ actions = "beer" }: { actions?: "beer" | "termin" } = {}) {
  const header = await fetchHeader();
  const panels = header?.panels?.length ? header.panels : menuPanels;
  const planerFoto = panels.find((panel) => /planen/i.test(panel.label))?.teasers?.[0];
  const menu = panels.map((panel) =>
    /^küchen$/i.test(panel.label)
      ? {
          ...panel,
          teasers: (panel.teasers ?? []).flatMap((teaser) => {
            if (!/outdoor/i.test(`${teaser.caption} ${teaser.href}`)) return [teaser];
            return planerFoto ? [{ ...planerFoto, href: PLANNER_HREF, caption: "Küche planen", alt: "Küche planen" }] : [];
          }),
        }
      : panel,
  );

  return (
    <SiteHeader>
      <header>
        <ClickMenu
          actions={actions}
          panels={menu}
          dropdown={menu.find((panel) => /^küchen$/i.test(panel.label))?.id ?? menu[0]?.id ?? ""}
          logoSrc={header?.logo || "/logo.png"}
          wordmarkSrc={header?.wordmark}
          logoAlt={header?.logoAlt ?? "BEER Küchenmanufaktur"}
        />
      </header>
    </SiteHeader>
  );
}

/** Footer of the templates: crest, the site's link columns, round social buttons. */
export async function BeispielFooter({ cta = true }: { cta?: boolean }) {
  const [footer, header] = await Promise.all([fetchFooter(), fetchHeader()]);
  const copyright = footer.copyright.replace("{year}", String(new Date().getFullYear()));

  return (
    <>
      <footer data-beispiel-footer className="border-t border-[#2A2822] bg-nacht px-5 pt-24 pb-10 text-[#8A867E] md:px-12">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-[72px] flex justify-center">
            <LocaleLink href="/" aria-label="Zur Startseite">
              <CmsImage
                src={header?.logo || "/logo.png"}
                alt=""
                width={98}
                height={104}
                className="h-[104px] w-auto opacity-90 brightness-0 invert"
              />
            </LocaleLink>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(168px,1fr))] gap-x-9 gap-y-10 font-sans text-[13px] font-light leading-[2.1] [&_a]:!text-[13px] [&_a]:!leading-[2.1] [&_button]:!min-h-0 [&_button]:!text-[13px] [&_button]:!leading-[2.1] [&_button]:!text-[#B9B4AA]">
            {footer.columns.map((column) => (
              <div key={column.title}>
                <p className="mb-3.5 text-[11px] uppercase tracking-[3px] text-messing">{column.title}</p>
                <div className="flex flex-col">
                  {column.links.map((link) => (
                    <LocaleLink key={`${link.href}-${link.label}`} href={ctaHref(link.href, link.label)} className="!text-[#B9B4AA] hover:!text-white">
                      {link.label}
                    </LocaleLink>
                  ))}
                  {column.more ? <FooterRegions label={column.more.label} links={column.more.links} /> : null}
                </div>
              </div>
            ))}
            <div>
              <p className="mb-3.5 text-[11px] uppercase tracking-[3px] text-messing">{footer.contactTitle}</p>
              <div className="flex flex-col text-[#B9B4AA]">
                {footer.contactLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
                <div className="mt-3 flex gap-6">
                  {footer.shortcuts.map((link) => (
                    <LocaleLink key={link.label} href={ctaHref(link.href, link.label)} className="uppercase tracking-[1.5px] !text-messing">
                      {link.label}
                    </LocaleLink>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div
            data-beispiel-legal
            className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-[18px] border-t border-[#2A2822] pt-7 font-sans text-[12px] min-[1025px]:justify-between"
          >
            <div className="order-2 flex flex-wrap justify-center gap-6 min-[1025px]:order-1">
              {footer.legal.map((link) => (
                <LocaleLink key={link.label} href={link.href} className="!text-[#8A867E] hover:!text-white">
                  {link.label}
                </LocaleLink>
              ))}
            </div>
            <span className="order-3 w-full text-center font-light text-[#5C584F] md:w-auto min-[1025px]:order-2">{copyright}</span>
            <div className="order-1 flex w-full flex-wrap items-center justify-center gap-4 min-[1025px]:order-3 min-[1025px]:w-auto md:gap-6">
              {footer.social.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label}
                  title={link.label}
                  className="flex size-12 items-center justify-center rounded-full border border-[#2A2822] !text-[#8A867E] transition-colors hover:border-messing hover:!text-messing"
                >
                  <SocialOutline icon={link.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
      {cta ? <FloatingCta href={TERMIN_HREF} label="Beratung anfragen" /> : null}
    </>
  );
}

/** The dark closing band of the templates: a short line, one sentence, one outlined button. */
export function Abschluss({
  title,
  emphasis,
  text,
  href,
  label,
}: {
  title: string;
  emphasis: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <section className="bg-nacht px-5 py-28 text-center md:px-12 md:py-[140px]">
      <span className="mx-auto mb-9 block h-px w-14 bg-messing" aria-hidden />
      <h2 className="mb-[18px] font-serif text-[34px] font-medium leading-[1.2] text-[#FBF9F5] md:text-[42px]">
        {title} <em style={{ fontStyle: "italic" }}>{emphasis}</em>
      </h2>
      <p className="mx-auto mb-9 max-w-[760px] font-sans text-[16px] font-light leading-[1.7] text-[#B9B4AA]">{text}</p>
      <LocaleLink
        href={href}
        className="inline-block rounded-full border border-messing px-8 py-3.5 font-sans text-[14px] !text-messing transition-colors hover:bg-messing hover:!text-ink"
      >
        {label}
      </LocaleLink>
    </section>
  );
}

/** The outline icons of the templates' footer. */
function SocialOutline({ icon }: { icon: SocialIcon }) {
  if (icon === "houzz") {
    return <span className="font-sans text-[17px] font-medium tracking-[0.5px]">hz</span>;
  }
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      {icon === "instagram" ? (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </>
      ) : null}
      {icon === "youtube" ? (
        <>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10.4 9.6L15 12l-4.6 2.4V9.6z" />
        </>
      ) : null}
      {icon === "facebook" ? (
        <path d="M14.8 7.4h2V4.6h-2.3c-2.1 0-3.4 1.3-3.4 3.4v2h-2.2v2.8h2.2v6.6h2.9v-6.6h2.3l.4-2.8h-2.7V8.4c0-.6.3-1 .8-1z" />
      ) : null}
      {icon === "pinterest" ? (
        <path d="M9.6 20.4c-.5-1.7-.1-3.5.2-4.7l1-4.1a3.4 3.4 0 01-.3-1.4c0-1.4.8-2.4 1.8-2.4.8 0 1.2.6 1.2 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.2-2.4 3.2-5.2 0-2.2-1.5-3.8-4.1-3.8-3 0-4.9 2.2-4.9 4.6 0 .9.3 1.5.7 2 .2.2.2.3.2.6l-.2.8c-.1.3-.3.4-.6.2-1.2-.5-1.8-1.9-1.8-3.6 0-2.7 2.3-5.9 6.8-5.9 3.6 0 6 2.6 6 5.4 0 3.7-2 6.4-5 6.4-1 0-2-.6-2.3-1.2l-.6 2.4c-.2.8-.6 1.7-1 2.3z" />
      ) : null}
    </svg>
  );
}
