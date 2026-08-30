const LoginPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
        <h1 className="text-3xl font-bold text-white">Welcome Back</h1>

        <p className="mt-2 text-slate-400">
          Sign in to continue to MindSense AI.
        </p>

        <form className="mt-8 space-y-5">
          <input
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-400"
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-400"
          />

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-500 py-3 font-semibold text-white hover:bg-indigo-400"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <a href="/register" className="text-indigo-300 hover:text-indigo-200">
            Create one
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;