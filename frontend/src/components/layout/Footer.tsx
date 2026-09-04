import { Brain } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-6 w-6 text-indigo-400" />

          <span className="font-semibold text-white">
            MindSense AI
          </span>
        </div>

        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} MindSense AI. Wellness support, not
          diagnosis.
        </p>
      </div>
    </footer>
  );
};

export default Footer;