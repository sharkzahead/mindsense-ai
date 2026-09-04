import { Brain, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="/" className="flex items-center gap-2">
          <Brain className="h-8 w-8 text-indigo-400" />

          <span className="text-xl font-bold text-white">
            MindSense AI
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#how"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            How It Works
          </a>

          <a
            href="#faq"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            FAQ
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="ghost">
            <a href="/login">Login</a>
          </Button>

          <Button asChild>
            <a href="/register">Get Started</a>
          </Button>
        </div>

        <button
          type="button"
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;