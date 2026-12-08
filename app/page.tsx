import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import KineticTypographyBand from "@/components/KineticTypographyBand";
import PracticeMethodology from "@/components/PracticeMethodology";
import SelectedWorks from "@/components/SelectedWorks";

export default function Home() {
  return (
    <>
      <main className="flex-1">
        <Hero />
        <KineticTypographyBand />
        <SelectedWorks id="works" />
        <PracticeMethodology />
        <KineticTypographyBand
          top={["Building Approvals", "Bank Estimations", "Annur \u00b7 Coimbatore"]}
          bottom={["Interior Execution", "Exterior Design", "Est. 2016"]}
        />
      </main>
      <Footer />
    </>
  );
}
