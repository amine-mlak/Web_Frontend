import type { Metadata } from "next";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import TerminBuchung, { type Vorfreude } from "@/components/TerminBuchung";
import { cmsSrc } from "@/lib/beer-photos";
import { fetchKitchenTopics, fetchProjects } from "@/lib/catalog-api";
import { houseMetadata } from "@/lib/house-pages";
import { getRequestLocale } from "@/lib/locale";
import { fetchTeamMembers } from "@/lib/team-members";

export const revalidate = 120;

export function generateMetadata(): Promise<Metadata> {
  return houseMetadata("kontakt");
}

/** The building with the rock garden (media library: Themenfotos › Gebäude). */
const SHOWROOM_FOTO = "/cms-uploads/beer_kuechen_aussenbereich_5_b95d14ccdb.jpg";

/**
 * Kontakt is the booking itself, in the five steps of BEER's template (components/TerminBuchung.tsx).
 * The page hands over what the booking shows besides the calendar: the team's portraits and roles,
 * the photo of the building and the three cards of the confirmation.
 */
export default async function KontaktPage() {
  const locale = await getRequestLocale();
  const en = locale === "en";
  const [members, projects, topics] = await Promise.all([fetchTeamMembers(locale), fetchProjects(), fetchKitchenTopics()]);
  const team = members.map((person) => ({ name: person.name, role: person.role || undefined, photo: person.photo, photoSrcSet: person.photoSrcSet }));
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
    <main className="bg-paper">
      <LocalBusinessJsonLd />
      <TerminBuchung
        locale={locale}
        team={team}
        vorfreude={vorfreude}
        showroomFoto={{
          src: cmsSrc(SHOWROOM_FOTO, 1280),
          alt: en
            ? "The building of BEER Küchenmanufaktur in Badendorf with the rock garden in front"
            : "Das Gebäude der BEER Küchenmanufaktur in Badendorf mit dem Steingarten davor",
        }}
      />
    </main>
  );
}
