import EmotionTrendChart from "@/components/charts/EmotionTrendChart";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Brain,
  HeartPulse,
  Moon,
  Users,
  Zap,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

interface HistoryPoint {
  date: string;
  score: number;
}

interface DashboardHistory {
  phq9: HistoryPoint[];
  gad7: HistoryPoint[];
  sleep: HistoryPoint[];
  stress: HistoryPoint[];
  exercise: HistoryPoint[];
  social: HistoryPoint[];
}

interface EmotionHistoryItem {
  id: number;
  emotion: string;
  confidence: number | null;
  created_at: string;
}

const DashboardPage = () => {
  const [data, setData] =
    useState<DashboardData | null>(null);

  const [history, setHistory] =
    useState<DashboardHistory | null>(null);

  const [emotionHistory, setEmotionHistory] =
    useState<EmotionHistoryItem[]>([]);

  const [loading, setLoading] = useState(true);

  const [dashboardError, setDashboardError] =
    useState("");

  const [historyError, setHistoryError] =
    useState("");

  const [emotionError, setEmotionError] =
    useState("");

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);

      // -----------------------------
      // 1. Main dashboard
      // -----------------------------
      try {
        const response =
          await api.get<DashboardData>(
            "/dashboard",
          );

        setData(response.data);
      } catch (error) {
        console.error(
          "Dashboard API error:",
          error,
        );

        setDashboardError(
          "Unable to load your wellness data.",
        );
      }

      // -----------------------------
      // 2. Assessment history
      // -----------------------------
      try {
        const response =
          await api.get<DashboardHistory>(
            "/dashboard/history",
          );

        setHistory(response.data);
      } catch (error) {
        console.error(
          "Dashboard history API error:",
          error,
        );

        setHistoryError(
          "Assessment history could not be loaded.",
        );
      }

      // -----------------------------
      // 3. Emotion history
      // -----------------------------
      try {
        const response =
          await api.get<EmotionHistoryItem[]>(
            "/emotion/history",
          );

        setEmotionHistory(
          response.data,
        );
      } catch (error) {
        console.error(
          "Emotion history API error:",
          error,
        );

        setEmotionError(
          "Emotion history could not be loaded.",
        );
      }

      setLoading(false);
    };

    loadDashboardData();
  }, []);

  const wellnessScore = useMemo(() => {
    if (!data) {
      return null;
    }

    const values: number[] = [];

    if (
      data.latest_sleep_score !== null
    ) {
      values.push(
        data.latest_sleep_score,
      );
    }

    if (
      data.latest_exercise_score !== null
    ) {
      values.push(
        data.latest_exercise_score,
      );
    }

    if (
      data.latest_social_score !== null
    ) {
      values.push(
        data.latest_social_score,
      );
    }

    if (
      data.latest_phq9 !== null
    ) {
      values.push(
        Math.max(
          0,
          100 - data.latest_phq9 * 3.7,
        ),
      );
    }

    if (
      data.latest_gad7 !== null
    ) {
      values.push(
        Math.max(
          0,
          100 - data.latest_gad7 * 5,
        ),
      );
    }

    if (
      data.latest_stress_level !== null
    ) {
      values.push(
        Math.max(
          0,
          100 -
            data.latest_stress_level *
              10,
        ),
      );
    }

    if (values.length === 0) {
      return null;
    }

    const average =
      values.reduce(
        (sum, value) =>
          sum + value,
        0,
      ) / values.length;

    return Math.round(
      average,
    );
  }, [data]);

  const moodChartData = useMemo(() => {
    if (!data) {
      return [];
    }

    return Object.entries(
      data.mood_summary,
    ).map(([mood, count]) => ({
      mood,
      count,
    }));
  }, [data]);

  // ----------------------------------
  // Loading
  // ----------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
            <p className="text-slate-400">
              Loading your wellness dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------
  // Main dashboard failed
  // ----------------------------------

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-4xl font-bold">
            Dashboard
          </h1>

          <p className="mt-4 text-red-400">
            {dashboardError ||
              "No dashboard data available."}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Open the browser console to see the
            API error details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-7xl">

        {/* ========================================= */}
        {/* HEADER */}
        {/* ========================================= */}

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Your Wellness Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            A simple overview of your recent wellness
            activity.
          </p>
        </div>

        {/* ========================================= */}
        {/* MAIN API WARNING */}
        {/* ========================================= */}

        {dashboardError && (
          <div className="mb-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-300">
            {dashboardError}
          </div>
        )}

        {/* ========================================= */}
        {/* OVERALL WELLNESS */}
        {/* ========================================= */}

        <div className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-purple-500/10 p-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">

            <div>
              <p className="text-sm text-slate-400">
                Overall Wellness Indicator
              </p>

              <p className="mt-2 text-5xl font-bold">
                {wellnessScore ?? "--"}
                {wellnessScore !== null
                  ? "%"
                  : ""}
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                This is an educational wellness indicator
                calculated from recent self-reported
                assessments. It is not a clinical or medical
                diagnosis.
              </p>
            </div>

            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-8 border-indigo-500/20 bg-white/5">
              <HeartPulse className="h-12 w-12 text-indigo-300" />
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* SCORE CARDS */}
        {/* ========================================= */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* PHQ-9 */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                PHQ-9
              </p>

              <Brain className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_phq9 ?? "--"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Recent questionnaire score
            </p>
          </div>

          {/* GAD-7 */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                GAD-7
              </p>

              <Activity className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_gad7 ?? "--"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Recent questionnaire score
            </p>
          </div>

          {/* SLEEP */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Sleep
              </p>

              <Moon className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_sleep_score ?? "--"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Sleep wellness score
            </p>
          </div>

          {/* STRESS */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Stress
              </p>

              <Zap className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_stress_level ?? "--"}
              {data.latest_stress_level !== null
                ? "/10"
                : ""}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Current stress level
            </p>
          </div>

          {/* EXERCISE */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Exercise
              </p>

              <Activity className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_exercise_score ?? "--"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Physical activity score
            </p>
          </div>

          {/* SOCIAL */}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Social
              </p>

              <Users className="h-5 w-5 text-indigo-300" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {data.latest_social_score ?? "--"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Social wellness score
            </p>
          </div>
        </div>

        {/* ========================================= */}
        {/* WELLNESS TRENDS */}
        {/* ========================================= */}

        <div className="mt-10">

          <div className="mb-6">
            <h2 className="text-2xl font-semibold">
              Wellness Trends
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track your assessment scores over time.
            </p>
          </div>

          {historyError && (
            <div className="mb-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-300">
              {historyError}
            </div>
          )}

          {!history ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-slate-500">
                Assessment history is unavailable.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* PHQ-9 */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  PHQ-9 Trend
                </h3>

                {history.phq9.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No PHQ-9 history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart data={history.phq9}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 27]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* GAD-7 */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  GAD-7 Trend
                </h3>

                {history.gad7.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No GAD-7 history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart data={history.gad7}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 21]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* SLEEP */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  Sleep Trend
                </h3>

                {history.sleep.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No sleep history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart data={history.sleep}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 100]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* STRESS */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  Stress Trend
                </h3>

                {history.stress.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No stress history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart data={history.stress}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 10]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* EXERCISE */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  Exercise Trend
                </h3>

                {history.exercise.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No exercise history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart
                        data={history.exercise}
                      >

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 100]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* SOCIAL */}

              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold">
                  Social Trend
                </h3>

                {history.social.length === 0 ? (
                  <p className="flex h-72 items-center justify-center text-sm text-slate-500">
                    No social history yet.
                  </p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart data={history.social}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />

                        <XAxis
                          dataKey="date"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={{
                            stroke:
                              "rgba(255,255,255,0.1)",
                          }}
                          tickLine={false}
                        />

                        <YAxis
                          domain={[0, 100]}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#818cf8"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>

        {/* ========================================= */}
        {/* EMOTION TREND */}
        {/* ========================================= */}

        <div className="mt-10">

          {emotionError && (
            <div className="mb-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-300">
              {emotionError}
            </div>
          )}

          <EmotionTrendChart
            data={emotionHistory}
          />

        </div>

        {/* ========================================= */}
        {/* MOOD SUMMARY */}
        {/* ========================================= */}

        <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6">

          <div className="mb-6">
            <h2 className="text-2xl font-semibold">
              Mood Summary
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your journal mood distribution.
            </p>
          </div>

          {moodChartData.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No journal mood data yet.
            </p>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Mood Chart */}

              <div className="h-80">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={moodChartData}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.08)"
                    />

                    <XAxis
                      dataKey="mood"
                      tick={{
                        fill: "#94a3b8",
                        fontSize: 12,
                      }}
                      axisLine={{
                        stroke:
                          "rgba(255,255,255,0.1)",
                      }}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{
                        fill: "#94a3b8",
                        fontSize: 12,
                      }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="count"
                      fill="#818cf8"
                      radius={[
                        8,
                        8,
                        0,
                        0,
                      ]}
                    />

                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Mood Cards */}

              <div className="grid grid-cols-2 gap-4">

                {moodChartData.map(
                  ({ mood, count }) => (
                    <div
                      key={mood}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                    >

                      <p className="text-sm text-slate-400">
                        {mood}
                      </p>

                      <p className="mt-2 text-3xl font-bold">
                        {count}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        journal entries
                      </p>

                    </div>
                  ),
                )}

              </div>
            </div>
          )}
        </div>

        {/* ========================================= */}
        {/* DISCLAIMER */}
        {/* ========================================= */}

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs leading-6 text-slate-500">
            MindSense AI provides educational information and
            emotional support only. The indicators shown here
            are based on self-reported information and visible
            facial-expression estimates. They are not clinical
            diagnoses.
          </p>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;