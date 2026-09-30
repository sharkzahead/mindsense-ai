import { useEffect, useState } from "react";
import { CalendarDays, Smile } from "lucide-react";
import api from "@/services/api/api";

interface EmotionHistoryItem {
  id: number;
  emotion: string;
  confidence: number | null;
  created_at: string;
}

const EmotionHistoryPage = () => {
  const [history, setHistory] = useState<EmotionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await api.get<EmotionHistoryItem[]>(
          "/emotion/history"
        );

        setHistory(response.data);
      } catch (err) {
        console.error(err);
        setError("Unable to load emotion history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Emotion History
          </h1>

          <p className="mt-3 text-slate-400">
            Review previous visible facial-expression analysis
            results.
          </p>
        </div>

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-400">
            Loading emotion history...
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && history.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-12 text-center">
            <Smile className="mx-auto h-12 w-12 text-indigo-300" />

            <h2 className="mt-4 text-xl font-semibold">
              No emotion history yet
            </h2>

            <p className="mt-2 text-slate-400">
              Capture and analyze an expression from the Emotion
              page to create your first history record.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-indigo-500/10 p-3">
                    <Smile className="h-6 w-6 text-indigo-400" />
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold capitalize">
                      {item.emotion}
                    </h2>

                    {item.confidence !== null && (
                      <p className="mt-1 text-sm text-slate-400">
                        Confidence: {item.confidence.toFixed(2)}%
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays className="h-4 w-4" />

                  {new Date(item.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs leading-6 text-slate-500">
            Facial-expression results estimate visible expression
            only. They should not be interpreted as a diagnosis of
            depression, anxiety, stress, or another mental health
            condition.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmotionHistoryPage;