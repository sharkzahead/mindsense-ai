const LandingPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-2xl backdrop-blur-xl">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.25em] text-indigo-300">
          MindSense AI
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Your wellness companion, powered by AI.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
          A multimodal wellness assistant that combines text, questionnaires,
          and optional facial-expression analysis to provide supportive,
          non-diagnostic insights.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href="/login"
            className="rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400"
          >
            Get Started
          </a>

          <a
            href="#about"
            className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            Learn More
          </a>
        </div>

        <p className="mt-8 text-xs leading-5 text-slate-400">
          This application provides educational information and emotional
          support only. It is not intended to diagnose, treat, cure, or prevent
          any mental health condition.
        </p>
      </section>
    </main>
  );
};

export default LandingPage;