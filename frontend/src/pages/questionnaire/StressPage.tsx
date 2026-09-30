import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";

const StressPage = () => {
  const navigate = useNavigate();

  const [stressLevel, setStressLevel] = useState("");
  const [stressSource, setStressSource] = useState("");
  const [copingStrategy, setCopingStrategy] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!stressLevel || !stressSource) {
      setError("Please complete the required fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post(
        "/questionnaire/stress",
        {
          stress_level: Number(stressLevel),
          stress_source: stressSource,
          coping_strategy: copingStrategy || null,
        },
      );

      console.log("Stress result:", response.data);

      alert(
        `Stress assessment completed! Your stress category is ${response.data.stress_category}.`,
      );

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Stress submission error:", error);

      setError(
        error?.response?.data?.detail ||
          "Unable to submit the stress assessment.",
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
            Stress Assessment
          </h1>

          <p className="mt-2 text-slate-400">
            Tell us about your current stress level and
            what may be contributing to it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Stress Level */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="stressLevel"
              className="block text-sm font-medium text-slate-200"
            >
              How would you rate your current stress level?
            </label>

            <select
              id="stressLevel"
              value={stressLevel}
              onChange={(event) =>
                setStressLevel(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select stress level</option>

              {Array.from({ length: 10 }, (_, index) => {
                const value = index + 1;

                return (
                  <option key={value} value={value}>
                    {value} / 10
                  </option>
                );
              })}
            </select>
          </div>

          {/* Stress Source */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="stressSource"
              className="block text-sm font-medium text-slate-200"
            >
              What is the main source of your stress?
            </label>

            <select
              id="stressSource"
              value={stressSource}
              onChange={(event) =>
                setStressSource(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select a source</option>
              <option value="Work">Work</option>
              <option value="Study">Study</option>
              <option value="Family">Family</option>
              <option value="Relationships">Relationships</option>
              <option value="Financial">Financial</option>
              <option value="Health">Health</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Coping Strategy */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="copingStrategy"
              className="block text-sm font-medium text-slate-200"
            >
              What do you usually do to manage stress?
              <span className="ml-1 text-slate-500">
                (optional)
              </span>
            </label>

            <textarea
              id="copingStrategy"
              value={copingStrategy}
              onChange={(event) =>
                setCopingStrategy(event.target.value)
              }
              placeholder="For example: exercise, music, talking to friends..."
              rows={4}
              className="mt-3 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 py-3 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500"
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
              : "Submit Stress Assessment"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          This assessment provides wellness information
          and is not a medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default StressPage;