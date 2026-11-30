"use client";

import { useEffect, useState, type ReactNode } from "react";
import CmsImage from "@/components/CmsImage";

const DWELL_MS = 6500;
const FADE_MS = 1800;

/**
 * Photos that follow one another behind the words, with small dots at the lower right as in
 * BEER's inspiration template. A dot shows that photo at once; the change pauses for people who
 * ask for less motion.
 */
export default function FotoWechsel({ fotos, children }: { fotos: { src: string; alt: string }[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [reach, setReach] = useState(1);

  useEffect(() => {
    if (fotos.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = window.setTimeout(() => {
      const following = (index + 1) % fotos.length;
      setIndex(following);
      setReach((current) => Math.max(current, following + 1));
    }, DWELL_MS);
    return () => window.clearTimeout(next);
  }, [index, fotos.length]);

  const zeige = (target: number) => {
    setIndex(target);
    setReach((current) => Math.max(current, target + 1));
  };

  return (
    <section
      data-site-hero=""
      className="relative isolate h-[max(110vw,30rem)] overflow-hidden bg-nacht sm:h-[max(min(60vw,100svh-3.5rem),26rem)] lg:h-[660px]"
    >
      {fotos.map((foto, fotoIndex) => (
        <div
          key={`${foto.src}-${fotoIndex}`}
          className="absolute inset-0 bg-espresso transition-opacity ease-in-out motion-reduce:transition-none"
          style={{ opacity: fotoIndex === index ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
          aria-hidden={fotoIndex !== index}
        >
          {fotoIndex <= reach ? (
            <CmsImage
              src={foto.src}
              alt={foto.alt}
              fill
              priority={fotoIndex === 0}
              loading={fotoIndex === 0 ? "eager" : "lazy"}
              sizes="100vw"
              className="object-cover"
            />
          ) : null}
        </div>
      ))}

      {children}

      {fotos.length > 1 ? (
        <div className="absolute right-5 bottom-5 flex gap-1 md:right-12 md:bottom-10">
          {fotos.map((foto, fotoIndex) => (
            <button
              key={`dot-${foto.src}-${fotoIndex}`}
              type="button"
              onClick={() => zeige(fotoIndex)}
              aria-label={`Foto ${fotoIndex + 1} von ${fotos.length}`}
              aria-current={fotoIndex === index}
              className="flex size-6 cursor-pointer items-center justify-center"
            >
              <span
                className={`block size-[7px] rounded-full transition-colors ${fotoIndex === index ? "bg-paper" : "bg-paper/40 hover:bg-paper/70"}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
