import {
  BarChart3,
  Brain,
  Camera,
  MessageCircle,
  Mic,
  ClipboardList,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: MessageCircle,
    title: "AI Wellness Chat",
    description:
      "Have supportive conversations with an AI assistant designed to listen, encourage, and suggest healthy coping strategies.",
  },
  {
    icon: Brain,
    title: "Text & Sentiment Analysis",
    description:
      "Analyze written text for emotional and wellness-related signals while clearly communicating uncertainty.",
  },
  {
    icon: ClipboardList,
    title: "Wellness Questionnaire",
    description:
      "Answer structured questions about mood, sleep, stress, energy, relationships, and daily habits.",
  },
  {
    icon: Camera,
    title: "Facial Emotion Analysis",
    description:
      "With your explicit permission, optional webcam analysis can estimate visible facial expressions without diagnosing mental health conditions.",
  },
  {
    icon: Mic,
    title: "Voice Input",
    description:
      "Speak naturally using speech-to-text and send the converted text through the same wellness analysis pipeline.",
  },
  {
    icon: BarChart3,
    title: "Mood & Wellness Dashboard",
    description:
      "Track mood, stress, emotions, and wellness indicators over time through clear visualizations.",
  },
];

const Features = () => {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
          Features
        </p>

        <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
          One place for your everyday wellness journey
        </h2>

        <p className="mt-6 text-base leading-7 text-slate-400 sm:text-lg">
          MindSense AI brings together conversation, questionnaires, optional
          vision and voice input, and wellness tracking in one experience.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Card
              key={feature.title}
              className="group border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-white/[0.08]"
            >
              <CardContent className="p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
                  <Icon className="h-6 w-6 text-indigo-300 transition-transform duration-300 group-hover:scale-110" />
                </div>

                <h3 className="mt-6 text-xl font-semibold text-white">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
};

export default Features;