import FeaturesSection from "../components/home/Featuressection";
import HeroSection from "../components/home/HeroSection";
import EarningsStudio from "../components/home/EarningsStudio";

export default function Home() {
  return (
    <main id="main">
      <HeroSection />
      <EarningsStudio />
      <FeaturesSection />
    </main>
  );
}
