import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface HistoryPoint {
  date: string;
  score: number;
}

interface WellnessChartProps {
  title: string;
  data: HistoryPoint[];
  maxScore?: number;
}

const WellnessChart = ({
  title,
  data,
  maxScore,
}: WellnessChartProps) => {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-lg font-semibold">
        {title}
      </h2>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center">
          <p className="text-sm text-slate-500">
            No historical data yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                domain={
                  maxScore !== undefined
                    ? [0, maxScore]
                    : ["auto", "auto"]
                }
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
  );
};

export default WellnessChart;