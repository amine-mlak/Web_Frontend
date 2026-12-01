"use client";

import { useState } from "react";
import CmsImage from "@/components/CmsImage";
import LocaleLink from "@/components/LocaleLink";

export type FarbWahl = {
  name: string;
  text?: string;
  href: string;
  image: string;
  alt: string;
  /** Colour of the dot and of the panel beside the photo. */
  color: string;
  /** Second colour of a dot that stands for several colours: the dot is split in two halves. */
  split?: string;
  linkLabel?: string;
};

/** Whether text on this colour should be dark. */
function isLight(hex: string) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.replace(/./g, "$&$&") : raw;
  const [red, green, blue] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.55;
}

/**
 * The kitchen colours as on the start page today: a dot per colour, and with the chosen dot the
 * photo, the colour of the panel and its words change together. It only changes on a click.
 */
export default function FarbenWahl({ farben, groupLabel }: { farben: FarbWahl[]; groupLabel: string }) {
  const [active, setActive] = useState(0);
  const current = farben[active] ?? farben[0];
  const light = isLight(current.color);

  return (
    <div className="grid lg:min-h-[30rem] lg:grid-cols-12">
      <div className="photo-mood relative aspect-[4/3] overflow-hidden bg-nacht sm:aspect-[16/10] lg:col-span-8 lg:aspect-auto">
        {farben.map((farbe, index) => (
          <CmsImage
            key={farbe.name}
            src={farbe.image}
            alt={index === active ? farbe.alt : ""}
            aria-hidden={index === active ? undefined : true}
            fill
            sizes="(max-width: 1024px) 100vw, 750px"
            className={`object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      <div
        className={`flex flex-col justify-center gap-7 px-5 py-9 transition-colors duration-700 motion-reduce:transition-none sm:px-8 sm:py-12 lg:col-span-4 lg:px-10 ${
          light ? "text-ink ring-1 ring-ink/10 ring-inset" : "text-paper"
        }`}
        style={{ backgroundColor: current.color }}
      >
        <div className="grid">
          {farben.map((farbe, index) => (
            <div
              key={farbe.name}
              inert={index !== active}
              // Every colour fills the same box and its link sits on the box's last line, so the link
              // stays in one place whichever colour is chosen.
              className={`flex flex-col items-start [grid-area:1/1] transition-opacity duration-500 motion-reduce:transition-none ${
                index === active ? "opacity-100 delay-150" : "opacity-0"
              }`}
            >
              <h3 className="font-serif text-[28px] font-medium leading-[1.2] md:text-[32px]">
                <LocaleLink href={farbe.href} className="!text-current">
                  {farbe.name}
                </LocaleLink>
              </h3>
              {farbe.text ? <p className="mt-4 max-w-[34ch] font-sans text-[15px] font-light leading-[1.7] opacity-90">{farbe.text}</p> : null}
              <LocaleLink
                href={farbe.href}
                aria-label={`${farbe.name}: ${farbe.linkLabel ?? "Ansehen"}`}
                className="mt-auto inline-block pt-5 font-sans text-[15px] !text-current underline decoration-current/40 underline-offset-[5px] hover:decoration-current"
              >
                {farbe.linkLabel ?? "Ansehen"}
              </LocaleLink>
            </div>
          ))}
        </div>

        <div role="group" aria-label={groupLabel} className="flex flex-wrap gap-4">
          {farben.map((farbe, index) => (
            <button
              key={farbe.name}
              type="button"
              aria-pressed={index === active}
              aria-label={farbe.name}
              onClick={() => setActive(index)}
              className={`size-11 cursor-pointer rounded-full border border-current/30 outline-2 outline-offset-4 transition-[outline-color] duration-300 focus-visible:outline-current ${
                index === active ? "outline-current" : "outline-transparent hover:outline-current/40"
              }`}
              style={{
                background: farbe.split ? `linear-gradient(90deg, ${farbe.color} 50%, ${farbe.split} 50%)` : farbe.color,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
