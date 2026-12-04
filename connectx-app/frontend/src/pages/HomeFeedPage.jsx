import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Hash, ImagePlus, Send } from "lucide-react";
import { followApi, postApi, profileApi, storyApi } from "../api/endpoints";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import StoryBar from "../components/StoryBar";
import { useAuth } from "../context/AuthContext";

export default function HomeFeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [trending, setTrending] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const [quickCaption, setQuickCaption] = useState("");
  const [quickFiles, setQuickFiles] = useState([]);
  const [posting, setPosting] = useState(false);

  const loadFeed = useCallback(async (pageNum = 1, append = false) => {
    try {
      const res = await postApi.feed(pageNum);
      const items = res.data.results || res.data;
      setPosts((prev) => (append ? [...prev, ...items] : items));
      setHasMore(Boolean(res.data.next));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(1, false);
    storyApi.list().then((res) => setStories(res.data.results || res.data)).catch(() => {});
    profileApi.suggested().then((res) => setSuggested(res.data.results || res.data)).catch(() => {});
    postApi.trendingHashtags().then((res) => setTrending(res.data || [])).catch(() => {});
  }, [loadFeed]);

  const handleFollowToggle = async (username) => {
    await followApi.toggle(username);
    setSuggested((prev) => prev.filter((p) => p.username !== username));
    loadFeed(1, false);
  };

  const handleQuickPost = async (e) => {
    e.preventDefault();
    if (!quickCaption.trim() && quickFiles.length === 0) return;
    setPosting(true);
    const fd = new FormData();
    fd.append("caption", quickCaption);
    fd.append("visibility", "public");
    quickFiles.forEach((f) => fd.append("uploaded_media", f));
    try {
      await postApi.create(fd);
      setQuickCaption("");
      setQuickFiles([]);
      loadFeed(1, false);
      postApi.trendingHashtags().then((res) => setTrending(res.data || [])).catch(() => {});
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row justify-center gap-8">
      {/* Center IG Feed Column */}
      <div className="w-full max-w-[560px] mx-auto lg:mx-0 space-y-5">
        <StoryBar stories={stories} />

        <form onSubmit={handleQuickPost} className="cx-card p-4 space-y-3">
          <div className="flex items-start gap-3">
            <Avatar src={user?.avatar} username={user?.username} size="sm" />
            <textarea
              rows={2}
              value={quickCaption}
              onChange={(e) => setQuickCaption(e.target.value)}
              placeholder="Write a caption or share a moment with #hashtags..."
              className="cx-input"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="cx-btn-secondary text-xs cursor-pointer">
              <ImagePlus className="h-4 w-4 text-rose-400" />
              {quickFiles.length > 0 ? `${quickFiles.length} file(s)` : "Photo / Video"}
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(e) => setQuickFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
            <button type="submit" disabled={posting} className="cx-btn-primary text-xs">
              <Send className="h-3.5 w-3.5" />
              {posting ? "Sharing..." : "Share"}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="cx-card p-10 text-center text-slate-400">Loading your feed...</div>
        ) : posts.length === 0 ? (
          <div className="cx-card p-10 text-center space-y-3">
            <p className="font-semibold text-lg">Welcome to ConnectX</p>
            <p className="text-sm text-slate-400">
              Follow creators or share your first photo/video to see posts here.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/create" className="cx-btn-primary">
                Create Post
              </Link>
              <Link to="/explore" className="cx-btn-secondary">
                Explore
              </Link>
            </div>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={() => loadFeed(1, false)}
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
              />
            ))}
            {hasMore && (
              <button
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  loadFeed(next, true);
                }}
                className="cx-btn-secondary w-full"
              >
                Load more posts
              </button>
            )}
          </>
        )}
      </div>

      {/* Right IG Rail */}
      <aside className="hidden lg:block w-80 shrink-0 space-y-5">
        <div className="flex items-center justify-between px-1">
          <Link to={`/profile/${user?.username}`} className="flex items-center gap-3 min-w-0">
            <Avatar src={user?.avatar} username={user?.username} size="md" />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{user?.username}</p>
              <p className="text-xs text-slate-400 truncate">{user?.display_name || user?.username}</p>
            </div>
          </Link>
          <Link to={`/profile/${user?.username}`} className="text-xs font-bold text-rose-400 hover:underline">
            View
          </Link>
        </div>

        <div className="cx-card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-400">Suggested for you</h2>
            <Link to="/search" className="text-xs font-semibold hover:text-rose-400">
              See All
            </Link>
          </div>
          {suggested.length === 0 ? (
            <p className="text-xs text-slate-400">No new suggestions right now.</p>
          ) : (
            <div className="space-y-3">
              {suggested.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2">
                  <Link to={`/profile/${p.username}`} className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={p.avatar} username={p.username} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{p.username}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {p.display_name || "Suggested for you"}
                      </p>
                    </div>
                  </Link>
                  <button
                    onClick={() => handleFollowToggle(p.username)}
                    className="text-xs font-bold text-rose-400 hover:text-rose-300"
                  >
                    Follow
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cx-card p-4 space-y-3">
          <h2 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <Hash className="h-3.5 w-3.5 text-fuchsia-400" /> Trending Hashtags
          </h2>
          {trending.length === 0 ? (
            <p className="text-xs text-slate-400">Use #hashtags in captions to trend.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {trending.map((item) => (
                <Link
                  key={item.tag}
                  to={`/explore?hashtag=${encodeURIComponent(item.tag)}`}
                  className="rounded-full border border-[var(--cx-border)] bg-[var(--cx-input)] hover:border-fuchsia-400 px-3 py-1 text-xs text-fuchsia-400"
                >
                  #{item.tag} <span className="text-slate-400">({item.count})</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-500 px-1">
          ConnectX · React · Django Channels · Kubernetes · Argo CD
        </p>
      </aside>
    </div>
  );
}
