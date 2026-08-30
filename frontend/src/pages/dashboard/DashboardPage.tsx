const DashboardPage = () => {
  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold">Dashboard</h1>

        <p className="mt-2 text-slate-400">
          Your personal wellness overview.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">Current Mood</p>
            <p className="mt-3 text-2xl font-bold">😊 Good</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">Stress</p>
            <p className="mt-3 text-2xl font-bold">Low</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">Wellness Score</p>
            <p className="mt-3 text-2xl font-bold">78%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;