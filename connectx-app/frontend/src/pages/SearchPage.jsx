import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { searchApi } from "../api/endpoints";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], posts: [] });
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const res = await searchApi.search(query.trim());
    setResults(res.data);
    setSearched(true);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users, bios, or posts..."
            className="cx-input pl-10"
          />
        </div>
        <button type="submit" className="cx-btn-primary">
          Search
        </button>
      </form>

      {searched && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase text-slate-400">
              People ({results.users.length})
            </h2>
            {results.users.length === 0 ? (
              <p className="text-sm text-slate-400">No matching users.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {results.users.map((u) => (
                  <Link
                    key={u.id}
                    to={`/profile/${u.username}`}
                    className="cx-card p-4 flex items-center gap-3 hover:border-cyan-400/60"
                  >
                    <Avatar src={u.avatar} username={u.username} />
                    <div>
                      <p className="font-semibold text-sm">{u.display_name || u.username}</p>
                      <p className="text-xs text-slate-400">@{u.username}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase text-slate-400">
              Posts ({results.posts.length})
            </h2>
            {results.posts.length === 0 ? (
              <p className="text-sm text-slate-400">No matching posts.</p>
            ) : (
              results.posts.map((p) => <PostCard key={p.id} post={p} />)
            )}
          </section>
        </div>
      )}
    </div>
  );
}
