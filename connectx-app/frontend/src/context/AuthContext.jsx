import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { buildWsUrl } from "../api/client";
import { authApi, notificationApi } from "../api/endpoints";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const [meRes, unreadRes] = await Promise.all([
        authApi.me(),
        notificationApi.unreadCount().catch(() => ({ data: { unread_count: 0 } })),
      ]);
      setUser(meRes.data);
      setUnreadNotifications(unreadRes.data.unread_count || 0);
    } catch {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Real-time WebSocket notifications listener
  useEffect(() => {
    if (!user) return;
    let ws;
    try {
      ws = new WebSocket(buildWsUrl("/notifications/"));
      ws.onmessage = () => {
        setUnreadNotifications((prev) => prev + 1);
      };
    } catch {
      // Fallback gracefully when WS unavailable
    }
    return () => {
      if (ws && ws.readyState <= 1) ws.close();
    };
  }, [user]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem("access_token", res.data.access);
    localStorage.setItem("refresh_token", res.data.refresh);
    await loadUser();
    return res.data;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    localStorage.setItem("access_token", res.data.access);
    localStorage.setItem("refresh_token", res.data.refresh);
    await loadUser();
    return res.data;
  };

  const logout = async () => {
    const refresh = localStorage.getItem("refresh_token");
    try {
      if (refresh) await authApi.logout(refresh);
    } catch {
      // ignore logout network errors
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setUser(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        unreadNotifications,
        setUnreadNotifications,
        refreshUser: loadUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
