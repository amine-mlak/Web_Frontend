import { redirect } from "next/navigation";
import { withLocale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale";

/** The preview of BEER's appointment page lived here; since 5 Dec 2026 it is the booking on /kontakt. */
export default async function TerminvereinbarungVorschau() {
  redirect(withLocale("/kontakt#termin", await getRequestLocale()));
}
