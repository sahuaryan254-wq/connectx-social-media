import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { followApi, postApi, profileApi, storyApi } from "../api/endpoints";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import StoryBar from "../components/StoryBar";

export default function HomeFeedPage() {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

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
    storyApi
      .list()
      .then((res) => setStories(res.data.results || res.data))
      .catch(() => {});
    profileApi
      .suggested()
      .then((res) => setSuggested(res.data.results || res.data))
      .catch(() => {});
  }, [loadFeed]);

  const handleFollowToggle = async (username) => {
    await followApi.toggle(username);
    setSuggested((prev) => prev.filter((p) => p.username !== username));
    loadFeed(1, false);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <StoryBar stories={stories} />

        {loading ? (
          <div className="cx-card p-8 text-center text-zinc-400">Loading your feed...</div>
        ) : posts.length === 0 ? (
          <div className="cx-card p-8 text-center space-y-3">
            <p className="text-zinc-300 font-medium">Your feed is quiet right now.</p>
            <p className="text-sm text-zinc-500">
              Follow people or create your first post to light up your timeline.
            </p>
            <div className="flex justify-center gap-3">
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

      <aside className="space-y-4">
        <div className="cx-card p-5 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
            Suggested Creators
          </h2>
          {suggested.length === 0 ? (
            <p className="text-xs text-zinc-500">No new suggestions right now.</p>
          ) : (
            <div className="space-y-3">
              {suggested.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2">
                  <Link to={`/profile/${p.username}`} className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={p.avatar} username={p.username} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{p.display_name || p.username}</p>
                      <p className="text-xs text-zinc-400 truncate">@{p.username}</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => handleFollowToggle(p.username)}
                    className="rounded-lg bg-orange-500/15 text-orange-400 hover:bg-orange-500 hover:text-black px-3 py-1 text-xs font-semibold transition"
                  >
                    Follow
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
