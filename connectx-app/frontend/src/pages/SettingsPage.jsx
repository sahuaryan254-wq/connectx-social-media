import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  Bookmark,
  Check,
  ExternalLink,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  Palette,
  Shield,
  Sun,
  UserCircle,
} from "lucide-react";
import { authApi, profileApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Avatar from "../components/Avatar";

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[var(--cx-border)] last:border-b-0">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs text-slate-400">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
          checked ? "bg-gradient-to-r from-fuchsia-500 to-rose-500" : "bg-slate-600"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [section, setSection] = useState("account");
  const [profile, setProfile] = useState(null);
  const [savedToast, setSavedToast] = useState("");
  const [passwords, setPasswords] = useState({ old_password: "", new_password: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [deactivatePw, setDeactivatePw] = useState("");
  const [deactivateErr, setDeactivateErr] = useState("");

  useEffect(() => {
    profileApi
      .getMine()
      .then((res) => setProfile(res.data))
      .catch(() => {});
  }, []);

  const updatePref = async (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    try {
      const res = await profileApi.updateSettings({ [key]: value });
      setProfile(res.data);
      setSavedToast("Settings saved");
      setTimeout(() => setSavedToast(""), 2000);
    } catch {
      // revert on error
      setProfile((prev) => ({ ...prev, [key]: !value }));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    try {
      await authApi.changePassword(passwords);
      setPwMsg("Password updated successfully.");
      setPasswords({ old_password: "", new_password: "" });
    } catch (err) {
      setPwErr(
        err.response?.data?.old_password ||
          err.response?.data?.new_password?.[0] ||
          "Failed to update password."
      );
    }
  };

  const handleDeactivate = async (e) => {
    e.preventDefault();
    setDeactivateErr("");
    try {
      await authApi.deactivate(deactivatePw);
      await logout();
      navigate("/login");
    } catch (err) {
      setDeactivateErr(err.response?.data?.detail || "Could not deactivate account.");
    }
  };

  const menuItems = [
    { id: "account", label: "Accounts Center", icon: UserCircle },
    { id: "privacy", label: "Account Privacy", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "interactions", label: "Comments & Messages", icon: MessageSquare },
    { id: "saved", label: "Saved & Activity", icon: Bookmark },
    { id: "security", label: "Password & Security", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "about", label: "Help & About", icon: HelpCircle },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Settings and activity</h1>
          <p className="text-xs text-slate-400">Manage your ConnectX privacy, notifications, and security</p>
        </div>
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-400 px-3 py-1 text-xs font-semibold">
            <Check className="h-3.5 w-3.5" /> {savedToast}
          </span>
        )}
      </div>

      <div className="cx-card overflow-hidden grid md:grid-cols-3 min-h-[520px]">
        {/* Left Instagram Settings Navigation Rail */}
        <aside className="border-b md:border-b-0 md:border-r border-[var(--cx-border)] p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-left transition ${
                  active
                    ? "bg-gradient-to-r from-fuchsia-500/15 to-rose-500/10 text-rose-400 font-semibold"
                    : "text-slate-400 hover:bg-white/5 hover:text-[var(--cx-text)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Settings Detail Panel */}
        <div className="md:col-span-2 p-6 space-y-6">
          {section === "account" && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Accounts Center</h2>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar src={user?.avatar} username={user?.username} size="md" />
                  <div>
                    <p className="font-bold text-sm">{profile?.display_name || user?.username}</p>
                    <p className="text-xs text-slate-400">@{user?.username}</p>
                  </div>
                </div>
                <Link to="/profile/edit" className="cx-btn-primary text-xs">
                  Edit profile
                </Link>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-[var(--cx-border)]">
                  <span className="text-slate-400">Email</span>
                  <span>{user?.email}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[var(--cx-border)]">
                  <span className="text-slate-400">Account Type</span>
                  <span className="text-fuchsia-400 font-semibold capitalize">{user?.role}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[var(--cx-border)]">
                  <span className="text-slate-400">Account Visibility</span>
                  <span>{profile?.is_private ? "Private" : "Public"}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400">Member Since</span>
                  <span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</span>
                </div>
              </div>
            </div>
          )}

          {section === "privacy" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Account Privacy</h2>
              <p className="text-xs text-slate-400">
                Control who can see your posts, stories, and online activity.
              </p>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] px-4">
                <ToggleSwitch
                  checked={Boolean(profile?.is_private)}
                  onChange={(val) => updatePref("is_private", val)}
                  label="Private account"
                  description="Only people who follow you will see your posts and stories."
                />
                <ToggleSwitch
                  checked={profile?.show_activity_status ?? true}
                  onChange={(val) => updatePref("show_activity_status", val)}
                  label="Show activity status"
                  description="Allow accounts you follow and message to see when you are active."
                />
              </div>
            </div>
          )}

          {section === "notifications" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Push & In-App Notifications</h2>
              <p className="text-xs text-slate-400">
                Choose which real-time notifications ConnectX sends to you.
              </p>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] px-4">
                <ToggleSwitch
                  checked={profile?.notify_likes ?? true}
                  onChange={(val) => updatePref("notify_likes", val)}
                  label="Likes"
                  description="Notify me when someone likes my post."
                />
                <ToggleSwitch
                  checked={profile?.notify_comments ?? true}
                  onChange={(val) => updatePref("notify_comments", val)}
                  label="Comments"
                  description="Notify me when someone comments on my post."
                />
                <ToggleSwitch
                  checked={profile?.notify_follows ?? true}
                  onChange={(val) => updatePref("notify_follows", val)}
                  label="New followers"
                  description="Notify me when someone starts following me."
                />
                <ToggleSwitch
                  checked={profile?.notify_messages ?? true}
                  onChange={(val) => updatePref("notify_messages", val)}
                  label="Direct messages"
                  description="Notify me when I receive a new chat message."
                />
              </div>
            </div>
          )}

          {section === "interactions" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">How Others Can Interact With You</h2>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] px-4">
                <ToggleSwitch
                  checked={profile?.allow_comments ?? true}
                  onChange={(val) => updatePref("allow_comments", val)}
                  label="Allow comments on your posts"
                  description="Turn off to prevent other users from commenting on your posts."
                />
                <ToggleSwitch
                  checked={profile?.allow_messages_from_everyone ?? true}
                  onChange={(val) => updatePref("allow_messages_from_everyone", val)}
                  label="Allow message requests from everyone"
                  description="When off, only your followers can start a new chat with you."
                />
              </div>
            </div>
          )}

          {section === "saved" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Saved & Your Activity</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <Link
                  to={`/profile/${user?.username}`}
                  className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-4 hover:border-rose-400 transition space-y-1"
                >
                  <Bookmark className="h-5 w-5 text-amber-400" />
                  <p className="font-semibold text-sm pt-1">Saved Posts & Media</p>
                  <p className="text-xs text-slate-400">Open your profile Saved tab to view bookmarks.</p>
                </Link>
                <Link
                  to="/notifications"
                  className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-4 hover:border-rose-400 transition space-y-1"
                >
                  <Bell className="h-5 w-5 text-fuchsia-400" />
                  <p className="font-semibold text-sm pt-1">Activity & Alerts</p>
                  <p className="text-xs text-slate-400">Review all likes, comments, and follows.</p>
                </Link>
              </div>
            </div>
          )}

          {section === "security" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-rose-400" /> Change Password
                </h2>
                {pwMsg && <p className="text-sm text-emerald-400">{pwMsg}</p>}
                {pwErr && <p className="text-sm text-rose-400">{pwErr}</p>}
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

              <div className="pt-4 border-t border-[var(--cx-border)] flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Log out of ConnectX</p>
                  <p className="text-xs text-slate-400">Blacklists your active JWT refresh token.</p>
                </div>
                <button onClick={logout} className="cx-btn-secondary text-rose-400 border-rose-500/40">
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </div>

              <div className="pt-4 border-t border-[var(--cx-border)] space-y-3">
                <p className="font-semibold text-sm text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" /> Deactivate Account
                </p>
                {deactivateErr && <p className="text-xs text-rose-400">{deactivateErr}</p>}
                <form onSubmit={handleDeactivate} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    required
                    value={deactivatePw}
                    onChange={(e) => setDeactivatePw(e.target.value)}
                    placeholder="Confirm password to deactivate"
                    className="cx-input"
                  />
                  <button
                    type="submit"
                    className="cx-btn-secondary text-rose-400 border-rose-500/40 shrink-0"
                  >
                    Deactivate
                  </button>
                </form>
              </div>
            </div>
          )}

          {section === "appearance" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Appearance</h2>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Theme Mode</p>
                  <p className="text-xs text-slate-400">
                    Currently using <span className="text-rose-400 font-semibold capitalize">{theme}</span> mode
                  </p>
                </div>
                <button onClick={toggleTheme} className="cx-btn-primary text-xs">
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  Switch to {theme === "dark" ? "Light" : "Dark"}
                </button>
              </div>
            </div>
          )}

          {section === "about" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Help & About ConnectX</h2>
              <div className="rounded-2xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-4 space-y-2 text-sm">
                <p className="font-semibold">ConnectX Social Platform v1.0</p>
                <p className="text-xs text-slate-400">
                  Full-stack Django + DRF + Channels + Celery + React + Vite + Kubernetes + Argo CD GitOps.
                </p>
                <a
                  href="/api/docs/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-400 hover:underline pt-2"
                >
                  Open Interactive API Docs (Swagger) <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
