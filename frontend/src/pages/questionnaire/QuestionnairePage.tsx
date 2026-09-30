import { useNavigate } from "react-router-dom";
import {
  Brain,
  HeartPulse,
  Moon,
  Zap,
  Activity,
  Users,
} from "lucide-react";

const assessments = [
  {
    title: "PHQ-9",
    description:
      "Check in on your recent mood and emotional well-being.",
    path: "/questionnaire/phq9",
    icon: Brain,
  },
  {
    title: "GAD-7",
    description:
      "Reflect on recent anxiety, worry, and nervousness.",
    path: "/questionnaire/gad7",
    icon: HeartPulse,
  },
  {
    title: "Sleep",
    description:
      "Review your sleep duration and sleep quality.",
    path: "/questionnaire/sleep",
    icon: Moon,
  },
  {
    title: "Stress",
    description:
      "Assess your current stress level and possible sources.",
    path: "/questionnaire/stress",
    icon: Zap,
  },
  {
    title: "Exercise",
    description:
      "Track your physical activity and exercise routine.",
    path: "/questionnaire/exercise",
    icon: Activity,
  },
  {
    title: "Social Wellness",
    description:
      "Reflect on your social connections and sense of belonging.",
    path: "/questionnaire/social",
    icon: Users,
  },
];

const QuestionnairePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Wellness Assessments
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Choose an assessment to reflect on different
            areas of your everyday wellness. These tools are
            designed for self-reflection and are not medical
            diagnoses.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {assessments.map((assessment) => {
            const Icon = assessment.icon;

            return (
              <button
                key={assessment.path}
                type="button"
                onClick={() => navigate(assessment.path)}
                className="group rounded-3xl border border-white/10 bg-white/5 p-6 text-left transition hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-white/[0.08]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10">
                  <Icon className="h-6 w-6 text-indigo-300" />
                </div>

                <h2 className="mt-5 text-xl font-semibold">
                  {assessment.title}
                </h2>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                  {assessment.description}
                </p>

                <div className="mt-6 text-sm font-medium text-indigo-300 transition group-hover:text-indigo-200">
                  Start assessment →
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuestionnairePage;