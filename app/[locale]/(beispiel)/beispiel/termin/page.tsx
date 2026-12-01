import type { Metadata } from "next";
import { BeispielFooter, BeispielHeader } from "@/components/beispiel/Rahmen";
import TerminAblauf, { type Vorfreude } from "@/components/beispiel/TerminAblauf";
import { cmsSrc } from "@/lib/beer-photos";
import { fetchKitchenTopics, fetchProjects } from "@/lib/catalog-api";
import { getRequestLocale } from "@/lib/locale";
import { fetchTeamMembers } from "@/lib/team-members";

/**
 * Example only, not linked anywhere: booking an appointment in the five steps of BEER's template
 * "BEER Beratung". Nothing is connected: the days and times are sample values and the last step
 * sends nothing. The real calendar stays components/TerminBuchung.tsx on /kontakt#termin.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Beispiel: Termin buchen nach BEER-Vorlage",
  robots: { index: false, follow: false },
};

/** The four kitchen designers of the template, in its order. Portraits come from the CMS team. */
const BERATER = ["Robert Stauber", "Christian Fellner", "Johannes Sperrer", "Robert Pecho"];

/** The building with the rock garden (media library: Themenfotos › Gebäude). */
const SHOWROOM_FOTO = "/cms-uploads/beer_kuechen_aussenbereich_5_b95d14ccdb.jpg";

export default async function BeispielTermin() {
  const locale = await getRequestLocale();
  const [team, projects, topics] = await Promise.all([fetchTeamMembers(locale), fetchProjects(), fetchKitchenTopics()]);
  const berater = BERATER.map((name) => {
    const person = team.find((item) => item.name === name);
    return { name, photo: person?.photo, photoSrcSet: person?.photoSrcSet };
  });
  const letzte = projects.find((project) => project.slug === "muenchen-weiss-design-insel" && project.image) ?? projects.find((project) => project.image);
  const stil = topics.find((topic) => topic.cluster === "stile" && topic.image);
  const vorfreude: Vorfreude[] = [
    letzte
      ? { title: "Zuletzt gebaut", text: "Küchen, die gerade unsere Werkstatt verlassen haben.", href: "/projekte", image: letzte.image, alt: letzte.title }
      : null,
    stil
      ? { title: "Küchenwelten", text: "Von modern bis Landhaus – finden Sie Ihren Stil.", href: "/kuechen/stile", image: stil.image, alt: stil.name }
      : null,
    {
      title: "Die Manufaktur",
      text: "Wer Ihre Küche baut – und wie.",
      href: "/ueber",
      image: cmsSrc("/cms-uploads/076_Showroom_9551399c54.jpg", 960),
      alt: "Blick in den Showroom der BEER Küchenmanufaktur",
    },
  ].filter((card): card is Vorfreude => Boolean(card));

  return (
    <div className="bg-paper">
      <BeispielHeader />
      <main>
        <TerminAblauf
          berater={berater}
          vorfreude={vorfreude}
          showroomFoto={{ src: cmsSrc(SHOWROOM_FOTO, 1280), alt: "Das Gebäude der BEER Küchenmanufaktur in Badendorf mit dem Steingarten davor" }}
        />
      </main>
      <BeispielFooter cta={false} />
    </div>
  );
}
