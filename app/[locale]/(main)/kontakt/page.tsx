import type { Metadata } from "next";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import TerminSeite from "@/components/TerminSeite";
import { houseMetadata } from "@/lib/house-pages";

export const revalidate = 120;

export function generateMetadata(): Promise<Metadata> {
  return houseMetadata("kontakt");
}

/**
 * Kontakt is the booking itself, after BEER's model "BEER Terminvereinbarung": all four questions
 * on one page (components/TerminSeite.tsx, components/TerminModell.tsx).
 */
export default function KontaktPage() {
  return (
    <main className="bg-paper">
      <LocalBusinessJsonLd />
      <TerminSeite />
    </main>
  );
}
