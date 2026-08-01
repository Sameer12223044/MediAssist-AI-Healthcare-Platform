import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";
import LandingStats from "../components/LandingStats";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

function Home() {
  return (
    <div style={{ background: "transparent", minHeight: "100vh" }}>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <LandingStats />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export default Home;
