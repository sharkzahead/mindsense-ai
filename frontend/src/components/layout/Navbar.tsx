import { Brain, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Brain className="h-8 w-8 text-indigo-400" />
          <span className="text-xl font-bold text-white">
            MindSense AI
          </span>
        </div>

        <nav className="hidden md:flex gap-6">
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          <a href="#faq">FAQ</a>
        </nav>

        <Button>Get Started</Button>

        <button className="md:hidden">
          <Menu />
        </button>
      </div>
    </header>
  );
};

export default Navbar;