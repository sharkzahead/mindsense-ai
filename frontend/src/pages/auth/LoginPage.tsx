
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { login } from "@/services/auth/authService";

const LoginPage = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    try {
      setLoading(true);

      const response = await login({
        email,
        password,
      });

      // ============================================
      // SAVE JWT TOKEN
      // ============================================

      if (!response?.access_token) {
        throw new Error("Login succeeded but no access token was returned.");
      }

      localStorage.setItem(
        "token",
        response.access_token,
      );

      console.log("Access token saved: YES");

      // ============================================
      // VERIFY TOKEN WAS SAVED
      // ============================================

      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        throw new Error("Unable to save authentication token.");
      }

      console.log("Token verification: SUCCESS");

      // ============================================
      // GO TO DASHBOARD
      // ============================================

      navigate("/dashboard");

    } catch (error) {
      console.error("Login error:", error);
      alert("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center lg:hidden">
        <h1 className="text-3xl font-bold text-white">
          MindSense AI
        </h1>

        <p className="mt-2 text-slate-400">
          Your AI-powered wellness companion
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10">
            <LogIn className="h-6 w-6 text-indigo-300" />
          </div>

          <h2 className="text-3xl font-bold text-white">
            Welcome back
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Sign in to continue your wellness journey.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-slate-200"
            >
              Email
            </Label>

            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              className="h-12 border-white/10 bg-slate-900/70 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-slate-200"
              >
                Password
              </Label>

              <Link
                to="/forgot-password"
                className="text-sm text-indigo-300 transition hover:text-indigo-200"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <Input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                className="h-12 border-white/10 bg-slate-900/70 pr-12 text-white placeholder:text-slate-500"
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(
                    (current) => !current,
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-slate-400">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/20 bg-slate-900"
            />
            Remember me
          </label>

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full"
          >
            {loading
              ? "Signing in..."
              : "Sign in"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-indigo-300 hover:text-indigo-200"
          >
            Create an account
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-xs leading-5 text-slate-500">
        MindSense AI provides educational information
        and emotional support only. It is not a medical
        diagnosis tool.
      </p>
    </div>
  );
};

export default LoginPage;
