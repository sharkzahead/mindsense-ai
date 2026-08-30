import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Hero />
    </div>
  );
};

export default LandingPage;