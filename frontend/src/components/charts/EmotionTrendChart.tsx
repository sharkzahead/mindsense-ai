import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface EmotionHistoryItem {
  id: number;
  emotion: string;
  confidence: number | null;
  created_at: string;
}

interface EmotionTrendChartProps {
  data: EmotionHistoryItem[];
}

interface ChartItem {
  date: string;
  emotion: string;
  indicator: number;
  confidence: number;
}

const emotionIndicator: Record<string, number> = {
  happy: 100,
  surprise: 80,
  neutral: 60,
  calm: 60,
  sad: 30,
  fear: 20,
  angry: 10,
  disgust: 10,
};

const getEmotionIndicator = (emotion: string): number => {
  return emotionIndicator[emotion.toLowerCase()] ?? 50;
};

const EmotionTrendChart = ({
  data,
}: EmotionTrendChartProps) => {
  const chartData: ChartItem[] = [...data]
    .reverse()
    .map((item) => ({
      date: new Date(item.created_at).toLocaleDateString(
        undefined,
        {
          month: "short",
          day: "numeric",
        },
      ),
      emotion: item.emotion,
      indicator: getEmotionIndicator(item.emotion),
      confidence: item.confidence ?? 0,
    }));

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-400">
          Facial Analysis
        </p>

        <h2 className="mt-2 text-2xl font-semibold text-white">
          Emotion Trend
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Recent visible facial-expression estimates recorded
          during your webcam analysis sessions.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-dashed border-white/10 bg-slate-950/40">
          <div className="text-center">
            <p className="text-base font-medium text-slate-300">
              No emotion data yet
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Visit the Emotion page and capture an expression to
              start building your history.
            </p>
          </div>
        </div>
      ) : (
        <div className="h-[340px] w-full">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 10,
              }}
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
                  stroke: "rgba(255,255,255,0.1)",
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

              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) {
                    return null;
                  }

                  const item = payload[0]
                    ?.payload as ChartItem | undefined;

                  if (!item) {
                    return null;
                  }

                  return (
                    <div className="min-w-[180px] rounded-2xl border border-white/10 bg-slate-900 p-4 shadow-2xl">
                      <p className="text-xs uppercase tracking-wider text-slate-500">
                        Visible Expression
                      </p>

                      <p className="mt-1 text-lg font-semibold capitalize text-white">
                        {item.emotion}
                      </p>

                      <div className="mt-3 space-y-1">
                        <p className="text-sm text-slate-400">
                          Indicator:{" "}
                          <span className="font-medium text-slate-200">
                            {item.indicator}
                          </span>
                        </p>

                        <p className="text-sm text-slate-400">
                          Confidence:{" "}
                          <span className="font-medium text-slate-200">
                            {item.confidence.toFixed(2)}%
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                }}
              />

              <Line
                type="monotone"
                dataKey="indicator"
                name="Expression Indicator"
                stroke="#818cf8"
                strokeWidth={3}
                dot={{
                  r: 4,
                  fill: "#818cf8",
                }}
                activeDot={{
                  r: 7,
                  fill: "#818cf8",
                }}
              />

              <Line
                type="monotone"
                dataKey="confidence"
                name="Confidence"
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={{
                  r: 3,
                  fill: "#64748b",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Sessions
          </p>

          <p className="mt-1 text-2xl font-bold text-white">
            {chartData.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Latest Expression
          </p>

          <p className="mt-1 text-2xl font-bold capitalize text-white">
            {chartData[chartData.length - 1]?.emotion ?? "—"}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
        <p className="text-xs leading-5 text-slate-500">
          The expression indicator is only a visualization used
          to display different expression categories on one chart.
          It is not a clinical score and does not measure
          depression, anxiety, stress, or overall mental health.
        </p>
      </div>
    </section>
  );
};

export default EmotionTrendChart;