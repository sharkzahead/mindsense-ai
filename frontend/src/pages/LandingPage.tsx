import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import Stats from "@/components/landing/Stats";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import CTA from "@/components/landing/CTA";
import Disclaimer from "@/components/landing/Disclaimer";
import FAQ from "@/components/landing/FAQ";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main>
        <Hero />
        <Stats />
        <Features />
        <HowItWorks />
        <FAQ />
        <CTA />
        <Disclaimer />
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;