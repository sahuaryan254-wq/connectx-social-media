import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Compass, Hash, Heart, MessageCircle, X } from "lucide-react";
import { postApi } from "../api/endpoints";
import PostCard from "../components/PostCard";

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeHashtag = searchParams.get("hashtag") || "";
  const [posts, setPosts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadExplore = useCallback(
    async (pageNum = 1, append = false, tag = activeHashtag) => {
      try {
        const res = await postApi.explore(pageNum, tag);
        const items = res.data.results || res.data;
        setPosts((prev) => (append ? [...prev, ...items] : items));
        setHasMore(Boolean(res.data.next));
      } finally {
        setLoading(false);
      }
    },
    [activeHashtag]
  );

  useEffect(() => {
    setPage(1);
    setLoading(true);
    loadExplore(1, false, activeHashtag);
  }, [activeHashtag, loadExplore]);

  useEffect(() => {
    postApi.trendingHashtags().then((res) => setTrending(res.data || [])).catch(() => {});
  }, []);

  const mediaPosts = posts.filter((p) => p.media && p.media.length > 0);
  const textPosts = posts.filter((p) => !p.media || p.media.length === 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Compass className="h-6 w-6 text-rose-400" />
          <div>
            <h1 className="text-xl font-bold">Explore</h1>
            <p className="text-xs text-slate-400">Discover trending posts & creators</p>
          </div>
        </div>

        {activeHashtag && (
          <button
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white px-3 py-1 text-xs font-bold"
          >
            #{activeHashtag} <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {trending.length > 0 && (
        <div className="cx-card p-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Hash className="h-4 w-4 text-rose-400 shrink-0" />
          {trending.map((t) => (
            <button
              key={t.tag}
              onClick={() => setSearchParams({ hashtag: t.tag })}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                activeHashtag === t.tag
                  ? "bg-rose-500 text-white font-bold"
                  : "bg-[var(--cx-input)] text-slate-300 hover:text-rose-400 border border-[var(--cx-border)]"
              }`}
            >
              #{t.tag} ({t.count})
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="cx-card p-10 text-center text-slate-400">Discovering trending posts...</div>
      ) : posts.length === 0 ? (
        <div className="cx-card p-10 text-center text-slate-400">No matching public posts yet.</div>
      ) : (
        <>
          {/* Instagram 3-Column Photo/Video Grid */}
          {mediaPosts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-3">
              {mediaPosts.map((post) => {
                const first = post.media[0];
                return (
                  <button
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-black border border-[var(--cx-border)]"
                  >
                    {first.media_type === "video" ? (
                      <video src={first.url} className="h-full w-full object-cover" />
                    ) : (
                      <img
                        src={first.url}
                        alt={post.caption || "Explore post"}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-5 text-white font-bold text-sm">
                      <span className="flex items-center gap-1.5">
                        <Heart className="h-5 w-5 fill-white" /> {post.likes_count}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MessageCircle className="h-5 w-5 fill-white" /> {post.comments_count}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Text-only posts cleanly below */}
          {textPosts.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-4">
              {textPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onUpdated={() => loadExplore(1, false, activeHashtag)}
                  onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
                />
              ))}
            </div>
          )}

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
        </>
      )}

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-xl w-full">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute -top-10 right-0 text-white hover:text-rose-400"
            >
              <X className="h-6 w-6" />
            </button>
            <PostCard
              post={selectedPost}
              onUpdated={() => loadExplore(1, false, activeHashtag)}
              onDeleted={(id) => {
                setPosts((prev) => prev.filter((p) => p.id !== id));
                setSelectedPost(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
