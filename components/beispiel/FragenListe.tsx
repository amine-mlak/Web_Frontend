"use client";

import { useId, useState } from "react";

export type Frage = { question: string; answer: string };

/**
 * Questions in BEER's look (thin lines, bronze plus): an answer glides open and shut instead of
 * jumping, the plus turns into a minus. Answers stay in the page's HTML while closed, so search
 * engines read them; closed answers are kept out of screen readers and the tab order.
 */
export default function FragenListe({ items }: { items: Frage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const baseId = useId();

  return (
    <div>
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;
        return (
          <div key={item.question} className="border-t border-[#E5E1DA]">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen((current) => (current === index ? null : index))}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-[22px] text-left font-sans text-[16px] text-ink"
              >
                <span className="transition-colors duration-300 group-hover:text-bronze">{item.question}</span>
                {/* A plus whose upright bar folds away: the minus of an open answer. */}
                <span aria-hidden className="relative size-3.5 shrink-0 text-bronze">
                  <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                  <span
                    className={`absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isOpen ? "scale-y-0" : "scale-y-100"
                    }`}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p
                  className={`pr-10 pb-6 font-sans text-[15px] font-light leading-[1.7] text-[#4A4A46] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0"
                  }`}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
      <div className="border-t border-[#E5E1DA]" />
    </div>
  );
}
