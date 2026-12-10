"use client";

import { useEffect, type RefObject } from "react";

/** Whether the visitor asked for less motion. */
export function prefersLessMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Calls `update` once per frame while the page scrolls or resizes, with the element's box and the
 * screen height. Nothing runs with reduced motion: the sections then stay as laid out.
 */
export function useScrollFrame<T extends HTMLElement>(
  ref: RefObject<T | null>,
  update: (box: DOMRect, screen: number, element: T) => void,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersLessMotion()) return;
    let queued = false;
    const run = () => {
      queued = false;
      update(element.getBoundingClientRect(), window.innerHeight, element);
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
    // The caller lists what its update depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
