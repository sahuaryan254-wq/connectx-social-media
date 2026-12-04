import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  Compass,
  Flame,
  Home,
  LogOut,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Avatar from "./Avatar";

export default function Layout({ children }) {
  const { user, unreadNotifications, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/feed", icon: Home, label: "Home" },
    { to: "/search", icon: Search, label: "Search" },
    { to: "/explore", icon: Compass, label: "Explore" },
    { to: "/stories", icon: Flame, label: "Stories" },
    { to: "/messages", icon: MessageCircle, label: "Messages" },
    {
      to: "/notifications",
      icon: Bell,
      label: "Notifications",
      badge: unreadNotifications,
    },
    { to: "/create", icon: PlusSquare, label: "Create" },
    { to: `/profile/${user?.username}`, icon: User, label: "Profile" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  if (user?.role === "admin" || user?.is_staff) {
    navItems.push({ to: "/admin", icon: ShieldCheck, label: "Admin" });
  }

  return (
    <div className="min-h-screen cx-surface-bg">
      {/* Instagram-style Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 border-r cx-sidebar-bg px-4 py-6">
        <div className="flex items-center justify-between px-2 mb-8">
          <Link to="/feed" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl ig-ring flex items-center justify-center text-white font-black text-base shadow-md">
              CX
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Connect<span className="bg-gradient-to-r from-fuchsia-500 to-amber-400 bg-clip-text text-transparent">X</span>
            </span>
          </Link>
          <button
            onClick={toggleTheme}
            title="Switch Light / Dark Mode"
            className="p-2 rounded-xl border border-[var(--cx-border)] text-slate-400 hover:text-rose-400 transition"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] transition group ${
                    isActive
                      ? "font-bold bg-gradient-to-r from-fuchsia-500/15 to-amber-500/10 text-rose-400"
                      : "text-slate-400 hover:bg-white/5 hover:text-[var(--cx-text)]"
                  }`
                }
              >
                <span className="flex items-center gap-3.5">
                  <Icon className="h-5 w-5 group-hover:scale-105 transition-transform" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-rose-500 text-white px-2 py-0.5 text-xs font-bold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[var(--cx-border)] space-y-2">
          <Link
            to={`/profile/${user?.username}`}
            className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5 transition"
          >
            <Avatar src={user?.avatar} username={user?.username} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.display_name || user?.username}</p>
              <p className="text-xs text-slate-400 truncate">@{user?.username}</p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:pl-64 min-h-screen flex flex-col pb-16 md:pb-0">
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 cx-sidebar-bg border-b">
          <Link to="/feed" className="text-lg font-extrabold tracking-tight">
            Connect<span className="bg-gradient-to-r from-fuchsia-500 to-amber-400 bg-clip-text text-transparent">X</span>
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-1.5 text-slate-400">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/notifications" className="relative p-1.5 text-slate-400">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link to="/messages" className="p-1.5 text-slate-400">
              <MessageCircle className="h-5 w-5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full px-4 sm:px-8 py-6 sm:py-8 flex justify-center">
          <div className="w-full max-w-5xl">{children}</div>
        </main>

        {/* Mobile Instagram Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 cx-sidebar-bg border-t flex justify-around py-2.5">
          {[
            { to: "/feed", icon: Home },
            { to: "/search", icon: Search },
            { to: "/create", icon: PlusSquare },
            { to: "/explore", icon: Compass },
            { to: `/profile/${user?.username}`, icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `p-2 rounded-xl ${isActive ? "text-rose-500" : "text-slate-400"}`
                }
              >
                <Icon className="h-6 w-6" />
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
