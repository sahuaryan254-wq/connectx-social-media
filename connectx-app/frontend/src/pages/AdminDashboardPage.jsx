import { useEffect, useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { authApi, postApi } from "../api/endpoints";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");

  const loadAdminData = async () => {
    try {
      const [statsRes, usersRes, postsRes] = await Promise.all([
        authApi.adminStats(),
        authApi.adminUsers(),
        authApi.adminPosts(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.results || usersRes.data);
      setPosts(postsRes.data.results || postsRes.data);
    } catch {
      setError("Admin privileges required to view platform analytics.");
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleActive = async (u) => {
    await authApi.adminUpdateUser(u.id, { is_active: !u.is_active });
    loadAdminData();
  };

  const deletePost = async (id) => {
    await postApi.remove(id);
    loadAdminData();
  };

  if (error) {
    return <div className="cx-card p-8 text-center text-rose-400">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-6 w-6 text-cyan-400" />
        <div>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <p className="text-xs text-slate-400">Platform metrics, user management & post moderation</p>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Users", value: stats.total_users },
            { label: "Active Users", value: stats.active_users },
            { label: "Total Posts", value: stats.total_posts },
            { label: "Comments", value: stats.total_comments },
            { label: "Likes", value: stats.total_likes },
            { label: "Active/All Stories", value: stats.total_stories },
          ].map((item) => (
            <div key={item.label} className="cx-card p-4">
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-2xl font-extrabold text-cyan-400 mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="cx-card overflow-x-auto">
        <div className="px-4 py-3 border-b border-[var(--cx-border)] font-semibold text-sm">Users</div>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-[var(--cx-border)] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Posts</th>
              <th className="px-4 py-3">Followers</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--cx-border)]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold">@{u.username}</p>
                  <p className="text-xs text-slate-400">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-cyan-400">{u.role}</td>
                <td className="px-4 py-3">{u.posts_count}</td>
                <td className="px-4 py-3">{u.followers_count}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      u.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {u.is_active ? "Active" : "Suspended"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(u)} className="text-xs text-cyan-400 hover:underline">
                    {u.is_active ? "Suspend" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cx-card overflow-x-auto">
        <div className="px-4 py-3 border-b border-[var(--cx-border)] font-semibold text-sm">
          Recent Posts Moderation
        </div>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-[var(--cx-border)] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Caption</th>
              <th className="px-4 py-3">Likes</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--cx-border)]">
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">@{p.author?.username}</td>
                <td className="px-4 py-3 max-w-md truncate text-slate-300">{p.caption || "(media post)"}</td>
                <td className="px-4 py-3">{p.likes_count}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => deletePost(p.id)}
                    className="inline-flex items-center gap-1 text-xs text-rose-400 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
