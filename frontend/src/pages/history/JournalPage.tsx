import { useEffect, useState } from "react";

import api from "@/services/api/api";

interface JournalEntry {
  id: number;
  mood: string;
  ai_summary: string;
  created_at: string;
}

const JournalPage = () => {
  const [content, setContent] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadEntries = async () => {
    try {
      const response = await api.get<JournalEntry[]>("/journal");
      setEntries(response.data);
    } catch (err) {
      console.error("Journal history error:", err);
      setError("Unable to load journal entries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!content.trim()) {
      setError("Please write something before saving.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await api.post("/journal", {
        content: content.trim(),
      });

      setContent("");

      await loadEntries();
    } catch (err: any) {
      console.error("Journal submission error:", err);

      setError(
        err?.response?.data?.detail ||
          "Unable to save your journal entry.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Mood Journal
          </h1>

          <p className="mt-2 text-slate-400">
            Write about your day and let MindSense AI help
            you reflect on your emotional well-being.
          </p>
        </div>

        {/* Journal Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/5 p-6"
        >
          <label
            htmlFor="journal"
            className="text-sm font-medium text-slate-200"
          >
            How are you feeling today?
          </label>

          <textarea
            id="journal"
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            placeholder="Write about your day, your thoughts, or anything you'd like to reflect on..."
            rows={7}
            className="mt-4 w-full resize-none rounded-2xl border border-white/10 bg-slate-950 p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
          />

          {error && (
            <div className="mt-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Analyzing..." : "Save Journal Entry"}
          </button>
        </form>

        {/* History */}
        <div className="mt-8">
          <h2 className="text-2xl font-semibold">
            Your Journal
          </h2>

          {loading ? (
            <p className="mt-5 text-slate-400">
              Loading your journal...
            </p>
          ) : entries.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-400">
              You haven't written any journal entries yet.
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-300">
                      {entry.mood}
                    </span>

                    <span className="text-xs text-slate-500">
                      {new Date(
                        entry.created_at,
                      ).toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-sm leading-7 text-slate-300">
                      {entry.ai_summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-slate-500">
          Journal analysis is intended for wellness support
          and self-reflection. It is not a medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default JournalPage;