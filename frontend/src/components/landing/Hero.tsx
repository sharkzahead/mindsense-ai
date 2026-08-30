import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const Hero = () => {
  return (
    <section className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-5xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-indigo-300">
          <Sparkles className="h-4 w-4" />
          AI-Powered Mental Wellness Assistant
        </div>

        <h1 className="text-5xl font-extrabold leading-tight text-white md:text-7xl">
          Understand Your Emotions.
          <br />
          Improve Your Well-being.
        </h1>

        <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-slate-300">
          MindSense AI combines text analysis, wellness questionnaires,
          optional voice input, and optional facial-expression analysis to
          provide supportive, non-diagnostic wellness insights.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button size="lg">
            Get Started
          </Button>

          <Button variant="outline" size="lg">
            Learn More
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;