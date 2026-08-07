import { HomeContent } from "@/components/HomeContent";
import { ScrollExperience } from "@/components/ScrollExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { PixelThemeSwitch } from "@/components/PixelThemeSwitch";

export default function Home() {
  return (
    <ScrollExperience>
      <PixelThemeSwitch className="floating-theme-switch" />
      <main id="main-content" tabIndex={-1}>
        <HomeContent />
      </main>
      <SiteFooter />
    </ScrollExperience>
  );
}
