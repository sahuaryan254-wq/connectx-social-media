import { useState } from "react";
import { KeyRound, Moon, Settings, Sun } from "lucide-react";
import { authApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [passwords, setPasswords] = useState({ old_password: "", new_password: "" });
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    try {
      await authApi.changePassword(passwords);
      setStatusMsg("Password updated successfully.");
      setPasswords({ old_password: "", new_password: "" });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.old_password ||
          err.response?.data?.new_password?.[0] ||
          "Failed to update password."
      );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-cyan-400" />
        <h1 className="text-xl font-bold">Account Settings</h1>
      </div>

      <div className="cx-card p-6 flex items-center justify-between">
        <div>
          <p className="font-semibold text-sm">Appearance</p>
          <p className="text-xs text-slate-400">
            Current theme: <span className="text-cyan-400 font-medium capitalize">{theme}</span>
          </p>
        </div>
        <button onClick={toggleTheme} className="cx-btn-secondary">
          {theme === "dark" ? <Sun className="h-4 w-4 text-cyan-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
          Switch to {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>

      <div className="cx-card p-6 space-y-2">
        <p className="text-xs uppercase text-slate-400 font-bold">Account Info</p>
        <p className="text-sm">
          <span className="text-slate-400">Username:</span> @{user?.username}
        </p>
        <p className="text-sm">
          <span className="text-slate-400">Email:</span> {user?.email}
        </p>
        <p className="text-sm">
          <span className="text-slate-400">Role:</span>{" "}
          <span className="text-cyan-400 font-semibold">{user?.role}</span>
        </p>
      </div>

      <div className="cx-card p-6 space-y-4">
        <div className="flex items-center gap-2 font-semibold">
          <KeyRound className="h-4 w-4 text-cyan-400" /> Change Password
        </div>

        {statusMsg && <p className="text-sm text-emerald-400">{statusMsg}</p>}
        {errorMsg && <p className="text-sm text-rose-400">{errorMsg}</p>}

        <form onSubmit={handlePasswordChange} className="space-y-3">
          <input
            type="password"
            required
            placeholder="Current password"
            value={passwords.old_password}
            onChange={(e) => setPasswords({ ...passwords, old_password: e.target.value })}
            className="cx-input"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 chars)"
            value={passwords.new_password}
            onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
            className="cx-input"
          />
          <button type="submit" className="cx-btn-primary">
            Update Password
          </button>
        </form>
      </div>

      <div className="cx-card p-6 flex items-center justify-between">
        <div>
          <p className="font-semibold text-sm">Session Management</p>
          <p className="text-xs text-slate-400">Sign out and blacklist current refresh token.</p>
        </div>
        <button onClick={logout} className="cx-btn-secondary text-rose-400 border-rose-500/40">
          Log out
        </button>
      </div>
    </div>
  );
}
