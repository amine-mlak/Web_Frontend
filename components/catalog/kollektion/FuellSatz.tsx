"use client";

import { useRef } from "react";
import { clamp, useScrollFrame } from "@/components/catalog/kollektion/scroll";
import { cn } from "@/lib/utils";

/**
 * One sentence, large, whose words fill from pale to full colour while it passes the screen
 * (pattern of the "scroll fill headline" on 21st.dev). Without motion every word is full colour.
 * The sentence is read as one paragraph; the words are only coloured one by one.
 */
export default function FuellSatz({
  text,
  kicker,
  tone = "paper",
  className,
}: {
  text: string;
  /** A short line above the sentence (the collection's line). */
  kicker?: string;
  /** "paper": ink on light ground. "nacht": light on dark ground. */
  tone?: "paper" | "nacht";
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useScrollFrame(
    ref,
    (box, screen, element) => {
      // 0 when the sentence enters at the bottom, 1 by the time its top is a little above the middle.
      const progress = clamp((screen - box.top) / (screen * 0.5 + box.height * 0.5));
      const filled = Math.round(progress * words.length);
      const spans = element.children;
      for (let index = 0; index < spans.length; index++) {
        (spans[index] as HTMLElement).dataset.lit = index < filled ? "1" : "0";
      }
    },
    [words.length],
  );

  return (
    <section className={cn("px-5 py-16 sm:px-8 sm:py-24 lg:px-gutter lg:py-36", tone === "nacht" ? "bg-nacht" : "bg-paper", className)}>
      {kicker ? <p className="mb-6 font-sans text-[16px] font-medium text-bronze lg:mb-8">{kicker}</p> : null}
      <p
        ref={ref}
        className={cn(
          "max-w-[24ch] font-serif text-[28px] leading-[1.2] font-medium tracking-[-0.01em] sm:text-[42px] lg:max-w-[30ch] lg:text-[clamp(52px,4.6vw,68px)]",
          tone === "nacht" ? "text-paper" : "text-ink",
        )}
      >
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            data-lit="1"
            className={cn(
              "transition-[opacity] duration-300 data-[lit=0]:opacity-[0.16] motion-reduce:transition-none",
            )}
          >
            {word}
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </p>
    </section>
  );
}
