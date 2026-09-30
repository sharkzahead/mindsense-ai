import { useState } from "react";
import {
  Loader2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import api from "@/services/api/api";

interface SentimentResult {
  sentiment: string;
  confidence: number;
}

const TextSentiment = () => {
  const [text, setText] = useState("");
  const [result, setResult] =
    useState<SentimentResult | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const analyzeText = async () => {
    setError("");
    setResult(null);

    if (!text.trim()) {
      setError(
        "Please enter some text before analyzing.",
      );
      return;
    }

    setLoading(true);

    try {
      const response =
        await api.post<SentimentResult>(
          "/sentiment/analyze",
          {
            text: text.trim(),
          },
        );

      setResult(response.data);
    } catch (err) {
      console.error(
        "Sentiment analysis error:",
        err,
      );

      setError(
        "Unable to analyze the text. Please make sure the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            <MessageSquareText className="h-6 w-6 text-indigo-300" />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white">
              Text Sentiment Analysis
            </h2>

            <p className="text-sm text-slate-500">
              AI-powered analysis of the emotional tone of your
              text.
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          Enter a journal entry or message to estimate its
          overall sentiment. This is an AI-generated text
          signal and is not a mental-health diagnosis.
        </p>
      </div>

      <textarea
        value={text}
        onChange={(event) =>
          setText(event.target.value)
        }
        placeholder="Write something about how you are feeling..."
        rows={6}
        maxLength={5000}
        className="w-full resize-none rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
      />

      <div className="mt-2 text-right text-xs text-slate-600">
        {text.length}/5000
      </div>

      <button
        type="button"
        onClick={analyzeText}
        disabled={loading}
        className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Analyze Sentiment
          </>
        )}
      </button>

      {error && (
        <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/50 p-6">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
            AI Sentiment
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h3 className="text-3xl font-bold capitalize text-white">
              {result.sentiment}
            </h3>

            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-sm font-medium text-indigo-300">
              {result.confidence.toFixed(2)}%
            </span>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-400">
                Confidence
              </span>

              <span className="text-slate-300">
                {result.confidence.toFixed(2)}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{
                  width: `${Math.min(
                    result.confidence,
                    100,
                  )}%`,
                }}
              />
            </div>
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-500">
            Sentiment analysis estimates the tone of the
            provided text. It should not be interpreted as a
            diagnosis of depression, anxiety, stress, or another
            mental-health condition.
          </p>
        </div>
      )}
    </div>
  );
};

export default TextSentiment;