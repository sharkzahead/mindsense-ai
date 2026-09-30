import { useEffect, useState } from "react";

import api from "@/services/api/api";

interface DashboardData {
  latest_phq9: number | null;
  latest_gad7: number | null;
  latest_sleep_score: number | null;
  latest_stress_level: number | null;
  latest_exercise_score: number | null;
  latest_social_score: number | null;
  mood_summary: Record<string, number>;
}

const DashboardPage = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setData(response.data);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Unable to load your wellness data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-slate-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-red-400">
            {error || "No dashboard data available."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold">
          Dashboard
        </h1>

        <p className="mt-2 text-slate-400">
          Your personal wellness overview.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* PHQ-9 */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              PHQ-9 Score
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_phq9 ?? "--"}
            </p>
          </div>

          {/* GAD-7 */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              GAD-7 Score
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_gad7 ?? "--"}
            </p>
          </div>

          {/* Sleep */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Sleep Score
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_sleep_score ?? "--"}
            </p>
          </div>

          {/* Stress */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Stress Level
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_stress_level ?? "--"}
              {data.latest_stress_level !== null && "/10"}
            </p>
          </div>

          {/* Exercise */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Exercise Score
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_exercise_score ?? "--"}
            </p>
          </div>

          {/* Social */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Social Score
            </p>

            <p className="mt-3 text-3xl font-bold">
              {data.latest_social_score ?? "--"}
            </p>
          </div>
        </div>

        {/* Mood Summary */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-semibold">
            Mood Summary
          </h2>

          {Object.keys(data.mood_summary).length === 0 ? (
            <p className="mt-4 text-slate-400">
              No journal mood data yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(data.mood_summary).map(
                ([mood, count]) => (
                  <div
                    key={mood}
                    className="rounded-xl bg-white/5 p-4"
                  >
                    <p className="text-slate-400">
                      {mood}
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {count}
                    </p>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;