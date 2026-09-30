import { useState } from "react";
import {
  Loader2,
  Sparkles,
  Brain,
  MessageSquare,
  Camera,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import api from "@/services/api/api";

interface MultimodalResponse {
  response: string;
  sentiment: string;
  sentiment_confidence: number | null;
  facial_emotion: string | null;
  facial_confidence: number | null;
}

const MultimodalAnalysis = () => {
  const [text, setText] = useState("");

  const [result, setResult] =
    useState<MultimodalResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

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

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      {/* Header */}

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
          MindSense AI uses your message together with available
          wellness information and recent visible facial-expression
          data to generate personalized supportive feedback.
        </p>
      </div>

      {/* Signals */}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <MessageSquare className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Text
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Current message analyzed for sentiment.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <Camera className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Facial Expression
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Uses the latest available webcam analysis.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <Brain className="h-5 w-5 text-indigo-300" />

          <p className="mt-3 text-sm font-medium text-white">
            Wellness Data
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Uses your latest available assessments.
          </p>
        </div>
      </div>

      {/* Input */}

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

      {/* Analyze Button */}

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

      {/* Error */}

      {error && (
        <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-300">
          {error}
        </div>
      )}

      {/* Result */}

      {result && (
        <div className="mt-8 space-y-5">

          {/* Signal cards */}

          <div className="grid gap-4 md:grid-cols-2">

            {/* Sentiment */}

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
                Text Sentiment
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h3 className="text-2xl font-bold capitalize text-white">
                  {result.sentiment}
                </h3>

                {result.sentiment_confidence !== null && (
                  <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                    {result.sentiment_confidence.toFixed(2)}%
                  </span>
                )}
              </div>
            </div>

            {/* Facial expression */}

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
                Recent Facial Expression
              </p>

              {result.facial_emotion ? (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-bold capitalize text-white">
                    {result.facial_emotion}
                  </h3>

                  {result.facial_confidence !== null && (
                    <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                      {result.facial_confidence.toFixed(2)}%
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  No recent facial-expression analysis is available.
                </p>
              )}
            </div>
          </div>

          {/* Gemini response */}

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

          {/* Disclaimer */}

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs leading-5 text-slate-500">
              This analysis combines several informational
              signals. Facial-expression and sentiment estimates
              may be imperfect and should not be interpreted as
              a diagnosis of depression, anxiety, stress, or any
              other mental-health condition.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default MultimodalAnalysis;