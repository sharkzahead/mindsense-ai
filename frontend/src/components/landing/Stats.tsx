import {
  Brain,
  Lock,
  MessageCircle,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  {
    icon: Brain,
    title: "Multimodal AI",
    description: "Combines multiple wellness signals.",
  },
  {
    icon: Lock,
    title: "Privacy First",
    description: "Webcam access requires your permission.",
  },
  {
    icon: MessageCircle,
    title: "Supportive Chat",
    description: "Empathetic, non-diagnostic conversations.",
  },
  {
    icon: TrendingUp,
    title: "Mood Tracking",
    description: "Track emotional wellness over time.",
  },
];

const Stats = () => {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
              className="border-white/10 bg-white/5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/10"
            >
              <CardContent className="flex flex-col items-center py-8 text-center">
                <div className="mb-4 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-3">
                  <Icon className="h-6 w-6 text-indigo-300" />
                </div>

                <h2 className="text-xl font-semibold text-white">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
};

export default Stats;