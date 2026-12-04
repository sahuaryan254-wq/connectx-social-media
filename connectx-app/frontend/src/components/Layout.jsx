import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  Compass,
  Flame,
  Home,
  LogOut,
  MessageCircle,
  PlusSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

export default function Layout({ children }) {
  const { user, unreadNotifications, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/feed", icon: Home, label: "Feed" },
    { to: "/explore", icon: Compass, label: "Explore" },
    { to: "/stories", icon: Flame, label: "Stories" },
    { to: "/search", icon: Search, label: "Search" },
    { to: "/create", icon: PlusSquare, label: "Create" },
    { to: "/messages", icon: MessageCircle, label: "Messages" },
    {
      to: "/notifications",
      icon: Bell,
      label: "Notifications",
      badge: unreadNotifications,
    },
    { to: `/profile/${user?.username}`, icon: User, label: "Profile" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  if (user?.role === "admin" || user?.is_staff) {
    navItems.push({ to: "/admin", icon: ShieldCheck, label: "Admin" });
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 border-r border-zinc-800/90 bg-[#0d0d11] px-4 py-6">
        <Link to="/feed" className="flex items-center gap-2.5 px-3 mb-8">
          <div className="h-9 w-9 rounded-xl bg-orange-500 flex items-center justify-center text-black font-black text-lg">
            CX
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Connect<span className="text-orange-500">X</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-orange-500 text-black font-semibold"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-orange-600 text-white px-2 py-0.5 text-xs font-bold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-zinc-800 space-y-3">
          <Link
            to={`/profile/${user?.username}`}
            className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-zinc-900"
          >
            <Avatar src={user?.avatar} username={user?.username} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.display_name || user?.username}</p>
              <p className="text-xs text-zinc-400 truncate">@{user?.username}</p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-zinc-400 hover:text-red-400 hover:bg-zinc-900 transition"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="md:pl-64 min-h-screen flex flex-col pb-16 md:pb-0">
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#0d0d11]/95 backdrop-blur border-b border-zinc-800">
          <Link to="/feed" className="text-lg font-bold">
            Connect<span className="text-orange-500">X</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative p-1.5 text-zinc-300">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-orange-500 text-black text-[10px] font-bold flex items-center justify-center px-1">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link to="/settings" className="p-1.5 text-zinc-300">
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full px-4 sm:px-8 py-8">
          <div className="w-full max-w-5xl mx-auto">{children}</div>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0d0d11]/95 backdrop-blur border-t border-zinc-800 flex justify-around py-2">
          {[
            { to: "/feed", icon: Home },
            { to: "/explore", icon: Compass },
            { to: "/create", icon: PlusSquare },
            { to: "/messages", icon: MessageCircle },
            { to: `/profile/${user?.username}`, icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `p-2 rounded-xl ${isActive ? "text-orange-500" : "text-zinc-400"}`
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
