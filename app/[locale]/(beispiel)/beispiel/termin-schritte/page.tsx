import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SiteHeader from "@/components/SiteHeader";
import TerminSeite from "@/components/TerminSeite";
import { getAnnouncement } from "@/lib/announcement";
import { getRequestLocale } from "@/lib/locale";

/**
 * Preview only, not linked anywhere: the booking of /kontakt with one question per screen and
 * back/next, so BEER can compare it with the one-page version. Same component, same calendar: a
 * form sent here is a real appointment. Header and footer are the site's own, as in the (main) layout.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Vorschau: Termin buchen in Schritten",
  robots: { index: false, follow: false },
};

export default async function TerminSchritteVorschau() {
  const announcement = await getAnnouncement(await getRequestLocale());
  return (
    <>
      <SiteHeader top={announcement ? <AnnouncementBar announcement={announcement} /> : undefined}>
        <Header />
      </SiteHeader>
      <main className="bg-paper">
        <TerminSeite paged />
      </main>
      <Footer />
    </>
  );
}
