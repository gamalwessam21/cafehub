import { AppShowcase } from "../components/AppShowcase";
import { Faq } from "../components/Faq";
import { Features } from "../components/Features";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { Navbar } from "../components/Navbar";
import { OurStory } from "../components/OurStory";
import { Pricing } from "../components/Pricing";
import { Testimonials } from "../components/Testimonials";
import { TrustBar } from "../components/TrustBar";

export function LandingPage() {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <Features />
        <OurStory />
        <AppShowcase />
        <Testimonials />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
