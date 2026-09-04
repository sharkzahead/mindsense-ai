import { ArrowRight, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTA = () => {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24">
      <div className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-indigo-500/10 p-8 text-center backdrop-blur-xl sm:p-12">
        <div className="absolute -left-20 -top-20 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
            <HeartPulse className="h-7 w-7 text-indigo-300" />
          </div>

          <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
            Start understanding your wellness journey
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-300">
            Explore supportive conversations, wellness check-ins, mood
            tracking, and optional multimodal insights in one place.
          </p>

          <Button asChild size="lg" className="mt-8">
            <a href="/register">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTA;