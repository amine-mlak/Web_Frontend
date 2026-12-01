"use client";

import { MapPin, Phone } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { chromeCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const LOCATION_HREF =
  "https://www.google.com/maps/search/?api=1&query=Badendorf+6%2C+85395+Wolfersdorf";
export const PHONE_HREF = "tel:+498168909910";
export const PHONE_LABEL = "+49 8168 909910";

const actionClass =
  "inline-flex h-9 shrink-0 items-center justify-center text-ink transition-opacity hover:opacity-60";

export default function HeaderActions({
  compact = false,
  location = true,
  look = "plain",
  className,
  onNavigate,
}: {
  compact?: boolean;
  /** "pill": round black pin and black phone pill, as in BEER's draft of the header. */
  look?: "plain" | "pill";
  /** The map pin; left out where the row is tight and the menu already leads to the showroom. */
  location?: boolean;
  className?: string;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const copy = chromeCopy[locale];

  if (look === "pill") {
    const round =
      "inline-flex size-[42px] shrink-0 items-center justify-center rounded-full bg-ink !text-white transition-opacity hover:opacity-85";
    return (
      <div className={cn("flex items-center gap-2.5", className)}>
        {location ? (
          <a
            href={LOCATION_HREF}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNavigate}
            aria-label={copy.location}
            data-umami-event="cta_location"
            data-umami-event-placement="header"
            className={round}
          >
            <MapPin className="size-4" strokeWidth={1.8} />
          </a>
        ) : null}
        <a
          href={PHONE_HREF}
          onClick={onNavigate}
          aria-label={`${copy.call} ${PHONE_LABEL}`}
          data-umami-event="cta_call"
          data-umami-event-placement="header"
          className={
            compact
              ? round
              : "inline-flex h-[42px] items-center gap-2.5 rounded-full bg-ink px-[22px] font-sans text-[14px] whitespace-nowrap !text-white transition-opacity hover:opacity-85"
          }
        >
          <Phone className={compact ? "size-4" : "size-[15px]"} strokeWidth={1.8} />
          {compact ? <span className="sr-only">{PHONE_LABEL}</span> : PHONE_LABEL}
        </a>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {location ? (
      <a
        href={LOCATION_HREF}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        aria-label={copy.location}
        data-umami-event="cta_location"
        data-umami-event-placement="header"
        // In the open phone menu the pin starts on the same line as the links above it.
        className={cn(actionClass, compact ? "w-9" : "pr-3")}
      >
        <MapPin className="size-4" strokeWidth={2} />
      </a>
      ) : null}
      <a
        href={PHONE_HREF}
        onClick={onNavigate}
        aria-label={`${copy.call} ${PHONE_LABEL}`}
        data-umami-event="cta_call"
        data-umami-event-placement="header"
        className={cn(actionClass, compact ? "w-9" : "gap-2 pl-2")}
      >
        <Phone className="size-4" strokeWidth={2} />
        {compact ? (
          <span className="sr-only">{PHONE_LABEL}</span>
        ) : (
          <span className="type-nav !text-[14px] font-normal tracking-[0.02em]">
            {PHONE_LABEL}
          </span>
        )}
      </a>
    </div>
  );
}
