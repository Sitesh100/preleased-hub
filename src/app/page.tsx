import HeroSection from "../components/home/HeroSection";
import EarningsStudio from "../components/home/EarningsStudio";
import {
  CategoriesSection,
  FeaturedSection,
  HomeFAQ,
  HowItWorksSection,
  JourneysSection,
} from "../components/home/Featuressection";

// Section order follows the content guide (§6.1.2). Testimonials are left out until there are
// genuine, permission-based examples.
export default function Home() {
  return (
    <main id="main">
      <HeroSection />
      <CategoriesSection />
      <JourneysSection />
      <FeaturedSection />
      <HowItWorksSection />
      <EarningsStudio />
      <HomeFAQ />
    </main>
  );
}
