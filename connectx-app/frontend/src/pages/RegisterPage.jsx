import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AuthShowcase from "../components/AuthShowcase";
import ConnectXLogo from "../components/ConnectXLogo";

export default function RegisterPage() {
  const { register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    display_name: "",
    password: "",
    password_confirm: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.password_confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      navigate("/feed");
    } catch (err) {
      const data = err.response?.data;
      const firstErr =
        data && typeof data === "object"
          ? Object.values(data).flat()[0]
          : "Registration failed. Please check your details.";
      setError(String(firstErr));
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

          <div className="max-w-sm w-full mx-auto space-y-5">
            <div className="lg:hidden flex justify-center">
              <ConnectXLogo size={42} showText={true} />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-bold">Create ConnectX account</h1>
              <p className="text-xs text-slate-400">
                Sign up to see photos, stories & messages from friends
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Username"
                className="cx-input rounded-2xl py-2.5"
              />
              <input
                type="text"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                placeholder="Full name"
                className="cx-input rounded-2xl py-2.5"
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email address"
                className="cx-input rounded-2xl py-2.5"
              />
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Password (min 8 characters)"
                className="cx-input rounded-2xl py-2.5"
              />
              <input
                type="password"
                required
                value={form.password_confirm}
                onChange={(e) => setForm({ ...form, password_confirm: e.target.value })}
                placeholder="Confirm password"
                className="cx-input rounded-2xl py-2.5"
              />

              <button
                type="submit"
                disabled={submitting}
                className="cx-btn-primary w-full rounded-full py-3 text-sm font-bold"
              >
                {submitting ? "Creating account..." : "Sign up"}
              </button>
            </form>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px flex-1 bg-[var(--cx-border)]" />
              <span>ALREADY HAVE AN ACCOUNT?</span>
              <div className="h-px flex-1 bg-[var(--cx-border)]" />
            </div>

            <Link
              to="/login"
              className="cx-btn-secondary w-full rounded-full py-3 text-sm font-semibold"
            >
              Log in instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
