import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";

const ExercisePage = () => {
  const navigate = useNavigate();

  const [exerciseMinutes, setExerciseMinutes] = useState("");
  const [exerciseType, setExerciseType] = useState("");
  const [daysPerWeek, setDaysPerWeek] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !exerciseMinutes ||
      !exerciseType ||
      !daysPerWeek
    ) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post(
        "/questionnaire/exercise",
        {
          exercise_minutes: Number(exerciseMinutes),
          exercise_type: exerciseType,
          days_per_week: Number(daysPerWeek),
        },
      );

      console.log("Exercise result:", response.data);

      alert(
        `Exercise assessment completed! Your fitness score is ${response.data.fitness_score}.`,
      );

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Exercise submission error:", error);

      setError(
        error?.response?.data?.detail ||
          "Unable to submit the exercise assessment.",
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
            Exercise Assessment
          </h1>

          <p className="mt-2 text-slate-400">
            Tell us about your regular physical activity.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Exercise Minutes */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="exerciseMinutes"
              className="block text-sm font-medium text-slate-200"
            >
              How many minutes do you exercise per session?
            </label>

            <input
              id="exerciseMinutes"
              type="number"
              min="0"
              max="300"
              value={exerciseMinutes}
              onChange={(event) =>
                setExerciseMinutes(event.target.value)
              }
              placeholder="30"
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Exercise Type */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="exerciseType"
              className="block text-sm font-medium text-slate-200"
            >
              What type of exercise do you usually do?
            </label>

            <select
              id="exerciseType"
              value={exerciseType}
              onChange={(event) =>
                setExerciseType(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select exercise type</option>
              <option value="Walking">Walking</option>
              <option value="Running">Running</option>
              <option value="Cycling">Cycling</option>
              <option value="Gym">Gym</option>
              <option value="Yoga">Yoga</option>
              <option value="Sports">Sports</option>
              <option value="Swimming">Swimming</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Days Per Week */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="daysPerWeek"
              className="block text-sm font-medium text-slate-200"
            >
              How many days per week do you exercise?
            </label>

            <select
              id="daysPerWeek"
              value={daysPerWeek}
              onChange={(event) =>
                setDaysPerWeek(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select days</option>

              {Array.from({ length: 8 }, (_, index) => (
                <option
                  key={index}
                  value={index}
                >
                  {index} {index === 1 ? "day" : "days"}
                </option>
              ))}
            </select>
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
              : "Submit Exercise Assessment"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          This assessment provides wellness information and
          is not a medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default ExercisePage;