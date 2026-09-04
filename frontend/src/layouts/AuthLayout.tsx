import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950">
      {/* Left Side */}
      <div className="hidden lg:flex flex-col justify-center px-16 bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950">
        <h1 className="text-5xl font-bold text-white">
          MindSense AI
        </h1>

        <p className="mt-6 max-w-lg text-lg text-slate-300 leading-8">
          Your AI-powered wellness companion. Track your emotions, complete
          wellness assessments, and receive supportive, non-diagnostic insights.
        </p>

        <div className="mt-12 space-y-4 text-slate-400">
          <p>✓ AI Wellness Chat</p>
          <p>✓ Mood Tracking</p>
          <p>✓ Optional Voice & Webcam Analysis</p>
          <p>✓ Privacy First</p>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center justify-center p-8">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;