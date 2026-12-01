import AnnouncementBar from "@/components/AnnouncementBar";
import FloatingCta from "@/components/FloatingCta";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { PreviewBanner } from "@/components/PreviewBanner";
import ScrollReset from "@/components/ScrollReset";
import SiteHeader from "@/components/SiteHeader";
import { getAnnouncement } from "@/lib/announcement";
import { getRequestLocale } from "@/lib/locale";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const announcement = await getAnnouncement(await getRequestLocale());

  return (
    <>
      <PreviewBanner />
      <ScrollReset />
      <SiteHeader top={announcement ? <AnnouncementBar announcement={announcement} /> : undefined}>
        <Header />
      </SiteHeader>
      {children}
      <Footer />
      <FloatingCta />
    </>
  );
}
