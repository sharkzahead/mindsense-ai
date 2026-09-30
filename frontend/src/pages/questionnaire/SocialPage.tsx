import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";

const SocialPage = () => {
  const navigate = useNavigate();

  const [socialInteractions, setSocialInteractions] =
    useState("");
  const [satisfaction, setSatisfaction] = useState("");
  const [lonelinessLevel, setLonelinessLevel] =
    useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !socialInteractions ||
      !satisfaction ||
      !lonelinessLevel
    ) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post(
        "/questionnaire/social",
        {
          social_interactions: Number(socialInteractions),
          satisfaction: Number(satisfaction),
          loneliness_level: Number(lonelinessLevel),
        },
      );

      console.log("Social result:", response.data);

      alert(
        `Social assessment completed! Your social score is ${response.data.social_score}.`,
      );

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Social submission error:", error);

      setError(
        error?.response?.data?.detail ||
          "Unable to submit the social assessment.",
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
            Social Wellness Assessment
          </h1>

          <p className="mt-2 text-slate-400">
            Tell us about your social connections and how
            connected you currently feel.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Social Interactions */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="socialInteractions"
              className="block text-sm font-medium text-slate-200"
            >
              How many meaningful social interactions do
              you typically have each week?
            </label>

            <input
              id="socialInteractions"
              type="number"
              min="0"
              max="100"
              value={socialInteractions}
              onChange={(event) =>
                setSocialInteractions(event.target.value)
              }
              placeholder="10"
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Satisfaction */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="satisfaction"
              className="block text-sm font-medium text-slate-200"
            >
              How satisfied are you with your social life?
            </label>

            <select
              id="satisfaction"
              value={satisfaction}
              onChange={(event) =>
                setSatisfaction(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">
                Select satisfaction level
              </option>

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

          {/* Loneliness */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <label
              htmlFor="lonelinessLevel"
              className="block text-sm font-medium text-slate-200"
            >
              How lonely have you been feeling recently?
            </label>

            <select
              id="lonelinessLevel"
              value={lonelinessLevel}
              onChange={(event) =>
                setLonelinessLevel(event.target.value)
              }
              className="mt-3 h-12 w-full rounded-md border border-white/10 bg-slate-900/70 px-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">
                Select loneliness level
              </option>

              {Array.from({ length: 10 }, (_, index) => {
                const value = index + 1;

                return (
                  <option key={value} value={value}>
                    {value} / 10
                  </option>
                );
              })}
            </select>

            <p className="mt-2 text-xs text-slate-500">
              1 = Not lonely, 10 = Very lonely
            </p>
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
              : "Submit Social Assessment"}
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

export default SocialPage;
