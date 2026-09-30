import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";

const SleepPage = () => {
  const navigate = useNavigate();

  const [sleepHours, setSleepHours] = useState("");
  const [sleepQuality, setSleepQuality] = useState("");
  const [bedtime, setBedtime] = useState("");
  const [wakeupTime, setWakeupTime] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!sleepHours || !sleepQuality || !bedtime || !wakeupTime) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post("/questionnaire/sleep", {
        sleep_hours: Number(sleepHours),
        sleep_quality: sleepQuality,
        bedtime,
        wakeup_time: wakeupTime,
      });

      console.log("Sleep result:", response.data);

      alert(
        `Sleep assessment completed! Your sleep score is ${response.data.sleep_score}.`,
      );

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Sleep submission error:", error);

      setError(
        error?.response?.data?.detail ||
          "Unable to submit the sleep assessment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Sleep Assessment
          </h1>

          <p className="mt-2 text-slate-400">
            Tell us about your recent sleep routine.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Sleep Hours */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="sleepHours"
              className="block text-sm font-medium text-slate-200"
            >
              How many hours do you usually sleep?
            </label>

            <input
              id="sleepHours"
              type="number"
              min="0"
              max="24"
              step="1"
              value={sleepHours}
              onChange={(event) =>
                setSleepHours(event.target.value)
              }
              placeholder="8"
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Sleep Quality */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="sleepQuality"
              className="block text-sm font-medium text-slate-200"
            >
              How would you describe your sleep quality?
            </label>

            <select
              id="sleepQuality"
              value={sleepQuality}
              onChange={(event) =>
                setSleepQuality(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select quality</option>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>
          </div>

          {/* Bedtime */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="bedtime"
              className="block text-sm font-medium text-slate-200"
            >
              What time do you usually go to bed?
            </label>

            <input
              id="bedtime"
              type="time"
              value={bedtime}
              onChange={(event) =>
                setBedtime(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Wake-up Time */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="wakeupTime"
              className="block text-sm font-medium text-slate-200"
            >
              What time do you usually wake up?
            </label>

            <input
              id="wakeupTime"
              type="time"
              value={wakeupTime}
              onChange={(event) =>
                setWakeupTime(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 p-4 text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-6 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Submitting..."
              : "Submit Sleep Assessment"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          This assessment provides wellness information and is
          not a medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default SleepPage;