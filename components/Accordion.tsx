"use client";

import { useId, useState } from "react";

export type AccordionItem = {
  slug?: string;
  question: string;
  answer: string;
};

export default function Accordion({
  items,
  headingLevel = "h3",
}: {
  items: AccordionItem[];
  /** One level below the heading of the section the accordion sits in. */
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();
  const Heading = headingLevel;

  return (
    <div>
      {items.map((item, index) => {
        const open = openIndex === index;
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;

        return (
          <div key={item.slug || item.question} className="border-t border-line">
            <Heading>
              <button
                id={buttonId}
                type="button"
                className="flex w-full items-center justify-between gap-8 py-[1.35rem] text-left"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() =>
                  setOpenIndex((current) => (current === index ? null : index))
                }
              >
                <span className="font-sans text-[16px] leading-snug font-normal text-ink">
                  {item.question}
                </span>
                {/* A plus whose upright bar folds away into the minus, in step with the answer. */}
                <span className="relative size-3.5 shrink-0 text-ink/55" aria-hidden="true">
                  <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                  <span
                    className={`absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      open ? "scale-y-0" : "scale-y-100"
                    }`}
                  />
                </span>
              </button>
            </Heading>
            {/* The answer stays in the HTML when closed (search engines read it);
                inert keeps closed answers out of screen readers and tab order. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!open}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p
                  className={`max-w-2xl pb-5 font-sans text-[15px] leading-relaxed font-light text-muted transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:text-[16px] ${
                    open ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
      <div className="border-t border-line" />
    </div>
  );
}
