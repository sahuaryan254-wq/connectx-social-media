import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { notificationApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await notificationApi.list();
      setItems(res.data.results || res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAll = async () => {
    await notificationApi.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadNotifications(0);
  };

  const handleMarkOne = async (id) => {
    await notificationApi.markRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnreadNotifications((c) => Math.max(0, c - 1));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6 text-orange-500" />
          <h1 className="text-xl font-bold">Notifications</h1>
        </div>
        <button onClick={handleMarkAll} className="cx-btn-secondary text-xs">
          <CheckCheck className="h-4 w-4 text-orange-500" /> Mark all read
        </button>
      </div>

      {loading ? (
        <div className="cx-card p-8 text-center text-zinc-400">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="cx-card p-8 text-center text-zinc-500">You&apos;re all caught up!</div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && handleMarkOne(n.id)}
              className={`cx-card p-4 flex items-center justify-between gap-3 cursor-pointer ${
                n.is_read ? "opacity-70" : "border-orange-500/40"
              }`}
            >
              <div className="flex items-center gap-3">
                <Avatar src={n.actor?.avatar} username={n.actor?.username} size="sm" />
                <div>
                  <p className="text-sm text-zinc-100">{n.message}</p>
                  <p className="text-xs text-zinc-500">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>
              {!n.is_read && <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
