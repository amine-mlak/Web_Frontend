import { cn } from "@/lib/utils";

/**
 * Pure, Pro and Premium as three steps of one family: three bars that rise, filled up to the
 * collection's own step. It shows how much freedom a collection gives (Pure 1, Pro 2, Premium 3).
 */
export default function LevelSteps({
  level,
  tone = "paper",
  className,
}: {
  level: number;
  /** "paper" on dark ground and photos, "ink" on light ground. */
  tone?: "paper" | "ink";
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("inline-flex items-end gap-[5px]", className)}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn(
            "block w-[7px] rounded-[1px] transition-colors duration-500",
            step === 1 ? "h-2.5" : step === 2 ? "h-4" : "h-[22px]",
            step <= level ? "bg-messing" : tone === "paper" ? "bg-paper/20" : "bg-ink/12",
          )}
        />
      ))}
    </span>
  );
}
