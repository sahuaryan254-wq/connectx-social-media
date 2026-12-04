import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Compass, Hash, X } from "lucide-react";
import { postApi } from "../api/endpoints";
import PostCard from "../components/PostCard";

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeHashtag = searchParams.get("hashtag") || "";
  const [posts, setPosts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadExplore = useCallback(async (pageNum = 1, append = false, tag = activeHashtag) => {
    try {
      const res = await postApi.explore(pageNum, tag);
      const items = res.data.results || res.data;
      setPosts((prev) => (append ? [...prev, ...items] : items));
      setHasMore(Boolean(res.data.next));
    } finally {
      setLoading(false);
    }
  }, [activeHashtag]);

  useEffect(() => {
    setPage(1);
    setLoading(true);
    loadExplore(1, false, activeHashtag);
  }, [activeHashtag, loadExplore]);

  useEffect(() => {
    postApi.trendingHashtags().then((res) => setTrending(res.data || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Compass className="h-6 w-6 text-orange-500" />
          <div>
            <h1 className="text-xl font-bold">Explore</h1>
            <p className="text-xs text-zinc-400">Trending public posts & hashtags across ConnectX</p>
          </div>
        </div>

        {activeHashtag && (
          <button
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 text-black px-3 py-1 text-xs font-bold"
          >
            #{activeHashtag} <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {trending.length > 0 && (
        <div className="cx-card p-4 flex items-center gap-2 overflow-x-auto">
          <Hash className="h-4 w-4 text-orange-500 shrink-0" />
          {trending.map((t) => (
            <button
              key={t.tag}
              onClick={() => setSearchParams({ hashtag: t.tag })}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                activeHashtag === t.tag
                  ? "bg-orange-500 text-black font-bold"
                  : "bg-zinc-900 text-zinc-300 hover:text-orange-400 border border-zinc-800"
              }`}
            >
              #{t.tag} ({t.count})
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="cx-card p-8 text-center text-zinc-400">Discovering trending posts...</div>
      ) : posts.length === 0 ? (
        <div className="cx-card p-8 text-center text-zinc-500">No matching public posts yet.</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdated={() => loadExplore(1, false, activeHashtag)}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
          {hasMore && (
            <button
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadExplore(next, true, activeHashtag);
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
