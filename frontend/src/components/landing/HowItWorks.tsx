import {
  MessageCircle,
  ClipboardList,
  Camera,
  Brain,
  HeartHandshake,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: MessageCircle,
    title: "Share how you feel",
    description:
      "Write a message or use voice input to describe what's happening in your day.",
  },
  {
    number: "02",
    icon: ClipboardList,
    title: "Complete your wellness check",
    description:
      "Answer questions about mood, sleep, stress, energy, relationships, and daily habits.",
  },
  {
    number: "03",
    icon: Camera,
    title: "Optional facial analysis",
    description:
      "With explicit camera permission, the system can analyze visible facial expressions. Images are not stored unless you explicitly allow it.",
  },
  {
    number: "04",
    icon: Brain,
    title: "AI combines the signals",
    description:
      "The system combines available inputs and communicates the result as a wellness indicator with uncertainty.",
  },
  {
    number: "05",
    icon: HeartHandshake,
    title: "Receive supportive insights",
    description:
      "Get personalized wellness suggestions, mood tracking, and supportive next steps.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
          How It Works
        </p>

        <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
          From your input to meaningful wellness insights
        </h2>

        <p className="mt-6 text-base leading-7 text-slate-400 sm:text-lg">
          MindSense AI uses the signals you choose to share and combines them
          carefully rather than treating any single signal as a diagnosis.
        </p>
      </div>

      <div className="relative mt-16">
        <div className="absolute left-6 top-6 hidden h-[calc(100%-3rem)] w-px bg-white/10 md:block" />

        <div className="space-y-8">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative flex gap-5 md:gap-8"
              >
                <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
                  <Icon className="h-5 w-5 text-indigo-300" />
                </div>

                <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:bg-white/[0.08]">
                  <div className="text-xs font-semibold tracking-[0.2em] text-indigo-300">
                    STEP {step.number}
                  </div>

                  <h3 className="mt-2 text-xl font-semibold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-3xl leading-7 text-slate-400">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;