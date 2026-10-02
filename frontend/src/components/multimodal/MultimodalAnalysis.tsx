import { useState } from "react";

import {
  Loader2,
  Sparkles,
  Brain,
  MessageSquare,
  Camera,
  Moon,
  Flame,
  Activity,
  Users,
  ClipboardCheck,
} from "lucide-react";

import ReactMarkdown from "react-markdown";

import api from "@/services/api/api";


interface MultimodalResponse {
  response: string;

  sentiment: string;
  sentiment_confidence: number | null;

  facial_emotion: string | null;
  facial_confidence: number | null;

  sleep_hours: number | null;
  sleep_score: number | null;

  stress_level: number | null;
  stress_category: string | null;

  phq9_score: number | null;
  phq9_severity: string | null;

  gad7_score: number | null;
  gad7_severity: string | null;

  exercise_score: number | null;
  social_score: number | null;
}


const MultimodalAnalysis = () => {

  const [text, setText] = useState("");

  const [result, setResult] =
    useState<MultimodalResponse | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  // ==========================================================
  // ANALYZE
  // ==========================================================

  const analyze = async () => {

    setError("");

    setResult(null);

    if (!text.trim()) {

      setError(
        "Please enter a message before starting the analysis.",
      );

      return;
    }

    setLoading(true);

    try {

      const response =
        await api.post<MultimodalResponse>(
          "/multimodal/analyze",
          {
            text: text.trim(),
          },
        );

      setResult(response.data);

    } catch (err) {

      console.error(
        "Multimodal analysis error:",
        err,
      );

      setError(
        "Unable to complete the multimodal analysis. Please make sure the backend is running and you are logged in.",
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================================
  // SIGNAL CARD
  // ==========================================================

  const SignalCard = ({
    icon,
    title,
    value,
    subtitle,
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
    subtitle?: string;
  }) => {

    return (
      <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-indigo-500/10 p-2">

            {icon}

          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            {title}
          </p>

        </div>

        <p className="mt-4 text-xl font-bold capitalize text-white">
          {value}
        </p>

        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        )}

      </div>
    );
  };


  return (

    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="mb-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-indigo-500/10 p-3">

            <Sparkles className="h-6 w-6 text-indigo-300" />

          </div>

          <div>

            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-400">
              AI Analysis
            </p>

            <h2 className="text-2xl font-semibold text-white">
              Multimodal Wellness Analysis
            </h2>

          </div>

        </div>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          MindSense AI combines your current message with
          available wellness information such as sleep,
          stress, questionnaires, exercise, social wellness,
          sentiment, and recent facial-expression estimates.
        </p>

      </div>


      {/* ================================================== */}
      {/* SIGNAL TYPES */}
      {/* ================================================== */}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">

          <MessageSquare className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Text
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Current message and sentiment.
          </p>

        </div>


        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">

          <Camera className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Facial Expression
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Latest available visible-expression estimate.
          </p>

        </div>


        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">

          <Brain className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Wellness Data
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Sleep, stress, questionnaires and lifestyle data.
          </p>

        </div>

      </div>


      {/* ================================================== */}
      {/* INPUT */}
      {/* ================================================== */}

      <label
        htmlFor="multimodal-message"
        className="mb-2 block text-sm font-medium text-slate-300"
      >
        How are you feeling?
      </label>

      <textarea
        id="multimodal-message"
        value={text}
        onChange={(event) =>
          setText(event.target.value)
        }
        maxLength={5000}
        rows={7}
        placeholder="Tell MindSense AI what is on your mind..."
        className="w-full resize-none rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
      />

      <div className="mt-2 flex justify-end text-xs text-slate-600">
        {text.length}/5000
      </div>


      {/* ================================================== */}
      {/* BUTTON */}
      {/* ================================================== */}

      <button
        type="button"
        onClick={analyze}
        disabled={loading}
        className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >

        {loading ? (

          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Analyzing...
          </>

        ) : (

          <>
            <Sparkles className="h-5 w-5" />
            Analyze My Wellness
          </>

        )}

      </button>


      {/* ================================================== */}
      {/* ERROR */}
      {/* ================================================== */}

      {error && (

        <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-300">
          {error}
        </div>

      )}


      {/* ================================================== */}
      {/* RESULT */}
      {/* ================================================== */}

      {result && (

        <div className="mt-8 space-y-5">

          {/* ============================================== */}
          {/* WELLNESS SIGNALS */}
          {/* ============================================== */}

          <div>

            <h3 className="mb-4 text-lg font-semibold text-white">
              Your Wellness Signals
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <SignalCard
                icon={
                  <MessageSquare className="h-5 w-5 text-indigo-300" />
                }
                title="Sentiment"
                value={result.sentiment}
                subtitle={
                  result.sentiment_confidence !== null
                    ? `${result.sentiment_confidence.toFixed(1)}% confidence`
                    : undefined
                }
              />


              <SignalCard
                icon={
                  <Camera className="h-5 w-5 text-indigo-300" />
                }
                title="Expression"
                value={
                  result.facial_emotion ||
                  "Not available"
                }
                subtitle={
                  result.facial_confidence !== null
                    ? `${result.facial_confidence.toFixed(1)}% confidence`
                    : undefined
                }
              />


              <SignalCard
                icon={
                  <Moon className="h-5 w-5 text-indigo-300" />
                }
                title="Sleep"
                value={
                  result.sleep_hours !== null
                    ? `${result.sleep_hours} hours`
                    : "Not available"
                }
                subtitle={
                  result.sleep_score !== null
                    ? `Sleep score: ${result.sleep_score}`
                    : undefined
                }
              />


              <SignalCard
                icon={
                  <Flame className="h-5 w-5 text-indigo-300" />
                }
                title="Stress"
                value={
                  result.stress_category ||
                  "Not available"
                }
                subtitle={
                  result.stress_level !== null
                    ? `Level: ${result.stress_level}`
                    : undefined
                }
              />


              <SignalCard
                icon={
                  <ClipboardCheck className="h-5 w-5 text-indigo-300" />
                }
                title="PHQ-9"
                value={
                  result.phq9_score !== null
                    ? `${result.phq9_score}`
                    : "Not available"
                }
                subtitle={
                  result.phq9_severity ||
                  undefined
                }
              />


              <SignalCard
                icon={
                  <Brain className="h-5 w-5 text-indigo-300" />
                }
                title="GAD-7"
                value={
                  result.gad7_score !== null
                    ? `${result.gad7_score}`
                    : "Not available"
                }
                subtitle={
                  result.gad7_severity ||
                  undefined
                }
              />


              <SignalCard
                icon={
                  <Activity className="h-5 w-5 text-indigo-300" />
                }
                title="Exercise"
                value={
                  result.exercise_score !== null
                    ? `${result.exercise_score}`
                    : "Not available"
                }
              />


              <SignalCard
                icon={
                  <Users className="h-5 w-5 text-indigo-300" />
                }
                title="Social Wellness"
                value={
                  result.social_score !== null
                    ? `${result.social_score}`
                    : "Not available"
                }
              />

            </div>

          </div>


          {/* ============================================== */}
          {/* GEMINI RESPONSE */}
          {/* ============================================== */}

          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">

            <div className="flex items-center gap-3">

              <Sparkles className="h-5 w-5 text-indigo-300" />

              <h3 className="text-lg font-semibold text-white">
                MindSense AI Support
              </h3>

            </div>

            <div className="prose prose-invert mt-5 max-w-none prose-p:text-slate-300 prose-headings:text-white prose-strong:text-white prose-li:text-slate-300">

              <ReactMarkdown>
                {result.response}
              </ReactMarkdown>

            </div>

          </div>


          {/* ============================================== */}
          {/* DISCLAIMER */}
          {/* ============================================== */}

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">

            <p className="text-xs leading-5 text-slate-500">
              This analysis combines informational wellness
              signals. Sentiment and facial-expression estimates
              may be imperfect. PHQ-9 and GAD-7 results are
              self-reflection tools and should not be interpreted
              as a medical diagnosis.
            </p>

          </div>

        </div>

      )}

    </section>

  );
};


export default MultimodalAnalysis;