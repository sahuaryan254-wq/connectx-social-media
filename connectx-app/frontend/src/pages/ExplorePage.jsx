import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { postApi } from "../api/endpoints";
import PostCard from "../components/PostCard";

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadExplore = async (pageNum = 1, append = false) => {
    try {
      const res = await postApi.explore(pageNum);
      const items = res.data.results || res.data;
      setPosts((prev) => (append ? [...prev, ...items] : items));
      setHasMore(Boolean(res.data.next));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExplore(1, false);
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Compass className="h-6 w-6 text-orange-500" />
        <div>
          <h1 className="text-xl font-bold">Explore</h1>
          <p className="text-xs text-zinc-400">Trending public posts across ConnectX</p>
        </div>
      </div>

      {loading ? (
        <div className="cx-card p-8 text-center text-zinc-400">Discovering trending posts...</div>
      ) : posts.length === 0 ? (
        <div className="cx-card p-8 text-center text-zinc-500">No public posts yet.</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdated={() => loadExplore(1, false)}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
          {hasMore && (
            <button
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadExplore(next, true);
              }}
              className="cx-btn-secondary w-full"
            >
              Load more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
