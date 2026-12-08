import { redirect } from "next/navigation";
import { withLocale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale";

/** The preview of the phone chooser lived here; since 8 Dec 2026 it is the chooser on /projekte. */
export default async function ReferenzenAuswahlVorschau() {
  redirect(withLocale("/projekte", await getRequestLocale()));
}
