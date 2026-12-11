import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AuthShowcase from "../components/AuthShowcase";
import ConnectXLogo from "../components/ConnectXLogo";

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username_or_email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate("/feed");
    } catch (err) {
      if (!err.response || err.response.status >= 500) {
        setError("Backend server unreachable on port 8000. Start Django backend and try again.");
      } else {
        setError(
          err.response?.data?.non_field_errors?.[0] ||
            err.response?.data?.detail ||
            "Invalid username/email or password."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen cx-surface-bg flex flex-col">
      <div className="flex-1 grid lg:grid-cols-2">
        <AuthShowcase />

        <div className="flex flex-col justify-center px-6 sm:px-12 py-10 lg:border-l border-[var(--cx-border)] relative">
          <button
            onClick={toggleTheme}
            title="Switch Light / Dark Mode"
            className="absolute top-5 right-5 p-2 rounded-full border border-[var(--cx-border)] text-slate-400 hover:text-rose-400 transition"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="max-w-sm w-full mx-auto space-y-6">
            <div className="lg:hidden flex justify-center">
              <ConnectXLogo size={42} showText={true} />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-bold">Log into ConnectX</h1>
              <p className="text-xs text-slate-400">
                Enter your username or email to continue
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                required
                value={form.username_or_email}
                onChange={(e) => setForm({ ...form, username_or_email: e.target.value })}
                placeholder="Username or email"
                className="cx-input rounded-2xl py-3"
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Password"
                  className="cx-input rounded-2xl py-3 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cx-btn-primary w-full rounded-full py-3 text-sm font-bold"
              >
                {submitting ? "Logging in..." : "Log in"}
              </button>
            </form>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px flex-1 bg-[var(--cx-border)]" />
              <span>OR</span>
              <div className="h-px flex-1 bg-[var(--cx-border)]" />
            </div>

            <Link
              to="/register"
              className="cx-btn-secondary w-full rounded-full py-3 text-sm font-semibold border-indigo-500/40 text-indigo-400 hover:text-white"
            >
              Create new account
            </Link>

            <div className="flex justify-center pt-2 opacity-80">
              <ConnectXLogo size={22} showText={true} />
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-[var(--cx-border)] py-4 px-6 text-center text-[11px] text-slate-500 flex flex-wrap justify-center gap-4">
        <span>ConnectX</span>
        <Link to="/" className="hover:underline">About</Link>
        <span>Explore</span>
        <span>Stories</span>
        <span>Direct Messages</span>
        <span>Kubernetes & Argo CD GitOps</span>
      </footer>
    </div>
  );
}
