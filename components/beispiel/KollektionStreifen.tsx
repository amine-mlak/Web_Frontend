"use client";

import { useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

export type KollektionStreifen = {
  id: string;
  /** Name on the closed strip and headline of the open one. */
  name: string;
  /** Small line above the name, e.g. the price frame. */
  line?: string;
  text: string;
  image: { src: string; alt: string };
  /** Words of the link under the strips while this one is open. */
  linkLabel: string;
  href: string;
};

/**
 * Photos side by side as narrow strips, as on the page "Geräte": the chosen one opens wide and
 * shows its words, the others wait as strips with their name. On phones the strips lie under
 * each other. Under the strips one link leads on to examples of the open strip.
 */
export default function KollektionStreifenReihe({
  streifen,
  label,
  linkClassName = "mt-8",
}: {
  streifen: KollektionStreifen[];
  label: string;
  /** Spacing of the link under the strips; a row across the full width gives it the page margin. */
  linkClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const current = streifen[active] ?? streifen[0];
  // The open strip takes six parts, each closed one a single part.
  const share = `${(600 / (6 + streifen.length - 1)).toFixed(3)}cqw`;

  return (
    <div>
      <div className="flex flex-col bg-nacht text-paper [container-type:inline-size] lg:h-[clamp(520px,40vw,640px)] lg:flex-row" aria-label={label} role="group">
        {streifen.map((strip, index) => {
          const open = index === active;
          return (
            <div
              key={strip.id}
              className={cn(
                "relative overflow-hidden transition-[height,flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:h-auto lg:min-w-0 lg:basis-0",
                open ? "h-[420px] lg:grow-[6]" : "h-[62px] lg:grow",
                index > 0 && "border-t border-paper lg:border-t-0 lg:border-l",
              )}
            >
              {/* The photo keeps the size of the open strip, so it does not rescale while it opens. */}
              <div
                className="photo-mood absolute top-1/2 left-0 h-[420px] w-full -translate-y-1/2 lg:top-0 lg:left-1/2 lg:h-full lg:w-[var(--open)] lg:-translate-x-1/2 lg:translate-y-0"
                style={{ ["--open" as string]: `calc(${share} + 2px)` }}
              >
                <CmsImage
                  src={strip.image.src}
                  alt={open ? strip.image.alt : ""}
                  fill
                  priority={index === 0}
                  loading={index === 0 ? undefined : "lazy"}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover"
                />
              </div>
              <span
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.74),rgb(0_0_0/0.18)_62%,rgb(0_0_0/0.1))]"
                aria-hidden
              />
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`kollektion-${strip.id}`}
                tabIndex={open ? -1 : undefined}
                onClick={() => setActive(index)}
                className={cn(
                  "absolute inset-0 z-[1] flex w-full items-center justify-between px-5 -outline-offset-4 lg:items-end lg:justify-center lg:px-0 lg:pb-7",
                  open ? "cursor-default" : "cursor-pointer",
                )}
              >
                <span
                  className={cn(
                    "font-serif text-[24px] font-medium whitespace-nowrap transition-opacity duration-300 lg:rotate-180 lg:text-[28px] lg:[writing-mode:vertical-rl]",
                    open && "opacity-0",
                  )}
                >
                  {strip.name}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "size-[34px] rounded-full border border-white/60 bg-black/20 text-center font-sans text-[20px] font-light leading-[31px] backdrop-blur-[6px] transition-opacity duration-300 lg:absolute lg:top-5 lg:left-1/2 lg:-translate-x-1/2",
                    open && "opacity-0",
                  )}
                >
                  +
                </span>
              </button>
              <div
                id={`kollektion-${strip.id}`}
                inert={!open}
                className={cn(
                  "absolute bottom-0 left-0 z-[2] w-full px-5 py-6 transition-opacity motion-reduce:transition-none md:px-10 md:py-9 lg:w-[var(--open)]",
                  open ? "opacity-100 delay-300 duration-700" : "invisible opacity-0 duration-200",
                )}
                style={{ ["--open" as string]: share }}
              >
                {strip.line ? <p className="mb-3 font-sans text-[11px] uppercase tracking-[3px] text-[#F6F3EC]">{strip.line}</p> : null}
                <h3 className="font-serif text-[30px] font-medium leading-[1.15] text-paper md:text-[38px]">{strip.name}</h3>
                <p className="mt-3 max-w-[30rem] font-sans text-[15px] font-light leading-[1.7] text-[#F1EEE7] md:text-[16px]">{strip.text}</p>
              </div>
            </div>
          );
        })}
      </div>
      <p className={linkClassName}>
        <LocaleLink href={current.href} className="border-b border-bronze pb-[3px] font-sans text-[15px] !text-gold hover:!text-bronze">
          {current.linkLabel}
        </LocaleLink>
      </p>
    </div>
  );
}
