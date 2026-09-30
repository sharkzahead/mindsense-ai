import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";

const questions = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen",
];

const options = [
  "Not at all",
  "Several days",
  "More than half the days",
  "Nearly every day",
];

const GAD7Page = () => {
  const navigate = useNavigate();

  const [answers, setAnswers] = useState<number[]>(
    Array(7).fill(-1),
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleAnswer = (
    questionIndex: number,
    value: number,
  ) => {
    setAnswers((previous) => {
      const updated = [...previous];
      updated[questionIndex] = value;
      return updated;
    });

    setError("");
  };

  const handleSubmit = async () => {
    if (answers.some((answer) => answer === -1)) {
      setError("Please answer all 7 questions.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        q1: answers[0],
        q2: answers[1],
        q3: answers[2],
        q4: answers[3],
        q5: answers[4],
        q6: answers[5],
        q7: answers[6],
      };

      const response = await api.post(
        "/questionnaire/gad7",
        payload,
      );

      console.log("GAD-7 result:", response.data);

      alert(
        `Assessment completed! Your score is ${response.data.total_score}.`,
      );

      navigate("/dashboard");
    } catch (error: any) {
      console.error("GAD-7 submission error:", error);

      setError(
        error?.response?.data?.detail ||
          "Unable to submit the assessment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            GAD-7 Wellness Check
          </h1>

          <p className="mt-2 text-slate-400">
            Answer each question based on how you have been
            feeling recently.
          </p>
        </div>

        <div className="space-y-6">
          {questions.map((question, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <p className="mb-4 font-medium">
                {index + 1}. {question}
              </p>

              <div className="space-y-3">
                {options.map((option, value) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-3 transition hover:bg-white/5"
                  >
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={value}
                      checked={answers[index] === value}
                      onChange={() =>
                        handleAnswer(index, value)
                      }
                    />

                    <span className="text-slate-300">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-6 rounded-xl bg-red-500/10 p-4 text-red-400">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-6 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Assessment"}
        </button>

        <p className="mt-6 text-center text-xs text-slate-500">
          This questionnaire is intended for wellness support
          and is not a medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default GAD7Page;