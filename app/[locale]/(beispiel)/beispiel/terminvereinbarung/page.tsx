import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SiteHeader from "@/components/SiteHeader";
import TerminModell, { type Vorfreude } from "@/components/TerminModell";
import { wide } from "@/components/beispiel/stil";
import { getAnnouncement } from "@/lib/announcement";
import { cmsSrc } from "@/lib/beer-photos";
import { fetchKitchenTopics, fetchProjects } from "@/lib/catalog-api";
import { getRequestLocale } from "@/lib/locale";
import { formatOpeningHours } from "@/lib/opening-hours";
import { getSiteSettings } from "@/lib/site-settings";
import { fetchTeamMembers } from "@/lib/team-members";

/**
 * Preview only, not linked anywhere: the appointment page after BEER's model "BEER
 * Terminvereinbarung" of 4 Dec 2026, on the real calendar (components/TerminModell.tsx). A form
 * sent here is a real appointment. The booking in use stays /kontakt (components/TerminBuchung.tsx)
 * until BEER has seen this page. Header and footer are the site's own, as in the (main) layout.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Vorschau: Terminvereinbarung nach BEER-Modell",
  robots: { index: false, follow: false },
};

/** A dark kitchen for the opening, as in the model; else the first reference with a photo. */
const HERO_PROJECT = "schwarz-grifflos-gebuerstete-platte";
/** The building with the rock garden (media library: Themenfotos › Gebäude). */
const SHOWROOM_FOTO = "/cms-uploads/beer_kuechen_aussenbereich_5_b95d14ccdb.jpg";

export default async function TerminvereinbarungVorschau() {
  const locale = await getRequestLocale();
  const en = locale === "en";
  const [announcement, members, projects, topics, settings] = await Promise.all([
    getAnnouncement(locale),
    fetchTeamMembers(locale),
    fetchProjects(),
    fetchKitchenTopics(),
    getSiteSettings(),
  ]);
  const team = members.map((person) => ({ name: person.name, role: person.role || undefined, photo: person.photo, photoSrcSet: person.photoSrcSet }));
  const hero = projects.find((project) => project.slug === HERO_PROJECT && project.image) ?? projects.find((project) => project.image);
  const letzte = projects.find((project) => project.slug === "muenchen-weiss-design-insel" && project.image) ?? projects.find((project) => project.image);
  const stil = topics.find((topic) => topic.cluster === "stile" && topic.image);
  const vorfreude: Vorfreude[] = [
    letzte
      ? {
          title: en ? "Recently built" : "Zuletzt gebaut",
          text: en ? "Kitchens that have just left our workshop." : "Küchen, die gerade unsere Werkstatt verlassen haben.",
          href: "/projekte",
          image: letzte.image,
          alt: letzte.title,
        }
      : null,
    stil
      ? {
          title: en ? "Kitchen styles" : "Küchenwelten",
          text: en ? "From modern to country house – find your style." : "Von modern bis Landhaus – finden Sie Ihren Stil.",
          href: "/kuechen/stile",
          image: stil.image,
          alt: stil.name,
        }
      : null,
    {
      title: en ? "The workshop" : "Die Manufaktur",
      text: en ? "Who builds your kitchen – and how." : "Wer Ihre Küche baut – und wie.",
      href: "/ueber",
      image: cmsSrc("/cms-uploads/076_Showroom_9551399c54.jpg", 960),
      alt: en ? "View into the showroom of BEER Küchenmanufaktur" : "Blick in den Showroom der BEER Küchenmanufaktur",
    },
  ].filter((card): card is Vorfreude => Boolean(card));

  return (
    <>
      <SiteHeader top={announcement ? <AnnouncementBar announcement={announcement} /> : undefined}>
        <Header />
      </SiteHeader>
      <main className="bg-paper">
        <TerminModell
          locale={locale}
          team={team}
          heroFoto={hero ? { src: wide(hero.image, 1280), alt: hero.title } : undefined}
          openingHours={formatOpeningHours(settings.openingHours, locale).join(" · ")}
          vorfreude={vorfreude}
          showroomFoto={{
            src: cmsSrc(SHOWROOM_FOTO, 1280),
            alt: en
              ? "The building of BEER Küchenmanufaktur in Badendorf with the rock garden in front"
              : "Das Gebäude der BEER Küchenmanufaktur in Badendorf mit dem Steingarten davor",
          }}
        />
      </main>
      <Footer />
    </>
  );
}
