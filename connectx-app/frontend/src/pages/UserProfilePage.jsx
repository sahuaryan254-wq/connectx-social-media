import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Bookmark, Edit3, Grid, Heart, Link as LinkIcon, List, MapPin, MessageCircle, X } from "lucide-react";
import { chatApi, followApi, postApi, profileApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";

export default function UserProfilePage() {
  const { username } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [tab, setTab] = useState("grid");
  const [selectedPost, setSelectedPost] = useState(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalUsers, setModalUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const isMe = user?.username === username;

  useEffect(() => {
    setLoading(true);
    setTab("grid");
    Promise.all([profileApi.getByUsername(username), postApi.byUsername(username)])
      .then(([profRes, postsRes]) => {
        setProfile(profRes.data);
        setPosts(postsRes.data.results || postsRes.data);
      })
      .finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    if (tab === "saved" && isMe) {
      postApi.saved().then((res) => setSavedPosts(res.data.results || res.data)).catch(() => {});
    }
  }, [tab, isMe]);

  const handleFollow = async () => {
    const res = await followApi.toggle(username);
    setProfile((prev) => ({
      ...prev,
      is_following: res.data.following,
      followers_count: res.data.followers_count,
    }));
  };

  const handleMessage = async () => {
    await chatApi.startConversation(username);
    navigate("/messages");
  };

  const openFollowModal = async (kind) => {
    setModalTitle(kind === "followers" ? "Followers" : "Following");
    setModalOpen(true);
    const res =
      kind === "followers"
        ? await followApi.followers(username)
        : await followApi.following(username);
    setModalUsers(res.data.results || res.data);
  };

  if (loading) {
    return <div className="cx-card p-10 text-center text-slate-400">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="cx-card p-10 text-center text-rose-400">Profile not found.</div>;
  }

  const mediaPosts = posts.filter((p) => p.media && p.media.length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Instagram-style Profile Header */}
      <div className="cx-card overflow-hidden">
        {profile.cover_image && (
          <div className="h-36 sm:h-44">
            <img src={profile.cover_image} alt="Cover" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-10">
          <div className="p-1 rounded-full ig-ring shrink-0">
            <div className="p-1 bg-[var(--cx-card)] rounded-full">
              <Avatar src={profile.avatar} username={profile.username} size="xl" />
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-4 w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <h1 className="text-xl font-bold">{profile.username}</h1>
              {isMe ? (
                <Link to="/profile/edit" className="cx-btn-secondary text-xs py-1.5">
                  <Edit3 className="h-3.5 w-3.5" /> Edit profile
                </Link>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleFollow}
                    className={`${profile.is_following ? "cx-btn-secondary" : "cx-btn-primary"} text-xs py-1.5`}
                  >
                    {profile.is_following ? "Following" : "Follow"}
                  </button>
                  <button onClick={handleMessage} className="cx-btn-secondary text-xs py-1.5">
                    <MessageCircle className="h-3.5 w-3.5" /> Message
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-center sm:justify-start gap-8 text-sm">
              <span>
                <strong className="text-base">{profile.posts_count}</strong>{" "}
                <span className="text-slate-400">posts</span>
              </span>
              <button onClick={() => openFollowModal("followers")} className="hover:underline">
                <strong className="text-base">{profile.followers_count}</strong>{" "}
                <span className="text-slate-400">followers</span>
              </button>
              <button onClick={() => openFollowModal("following")} className="hover:underline">
                <strong className="text-base">{profile.following_count}</strong>{" "}
                <span className="text-slate-400">following</span>
              </button>
            </div>

            <div className="space-y-1">
              <p className="font-semibold text-sm">{profile.display_name || profile.username}</p>
              {profile.bio && <p className="text-sm text-slate-300 whitespace-pre-line">{profile.bio}</p>}
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-rose-400" /> {profile.location}
                  </span>
                )}
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-fuchsia-400 font-medium hover:underline"
                  >
                    <LinkIcon className="h-3.5 w-3.5" /> {profile.website}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered IG-style Tabs */}
      <div className="flex justify-center gap-8 border-t border-[var(--cx-border)]">
        <button
          onClick={() => setTab("grid")}
          className={`flex items-center gap-1.5 py-3 text-xs font-bold uppercase tracking-wider border-t-2 -mt-px transition ${
            tab === "grid"
              ? "border-rose-500 text-[var(--cx-text)]"
              : "border-transparent text-slate-400 hover:text-[var(--cx-text)]"
          }`}
        >
          <Grid className="h-4 w-4" /> Posts
        </button>
        <button
          onClick={() => setTab("feed")}
          className={`flex items-center gap-1.5 py-3 text-xs font-bold uppercase tracking-wider border-t-2 -mt-px transition ${
            tab === "feed"
              ? "border-rose-500 text-[var(--cx-text)]"
              : "border-transparent text-slate-400 hover:text-[var(--cx-text)]"
          }`}
        >
          <List className="h-4 w-4" /> Feed
        </button>
        {isMe && (
          <button
            onClick={() => setTab("saved")}
            className={`flex items-center gap-1.5 py-3 text-xs font-bold uppercase tracking-wider border-t-2 -mt-px transition ${
              tab === "saved"
                ? "border-rose-500 text-[var(--cx-text)]"
                : "border-transparent text-slate-400 hover:text-[var(--cx-text)]"
            }`}
          >
            <Bookmark className="h-4 w-4" /> Saved
          </button>
        )}
      </div>

      {/* Tab Content */}
      {tab === "grid" && (
        mediaPosts.length === 0 ? (
          posts.length === 0 ? (
            <div className="cx-card p-10 text-center text-slate-400">No posts yet.</div>
          ) : (
            <div className="max-w-xl mx-auto space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
                />
              ))}
            </div>
          )
        ) : (
          <div className="grid grid-cols-3 gap-1 sm:gap-3">
            {mediaPosts.map((post) => {
              const first = post.media[0];
              return (
                <button
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className="group relative aspect-square overflow-hidden rounded-lg sm:rounded-xl bg-black border border-[var(--cx-border)]"
                >
                  {first.media_type === "video" ? (
                    <video src={first.url} className="h-full w-full object-cover" />
                  ) : (
                    <img
                      src={first.url}
                      alt={post.caption || "Post"}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-4 text-white font-bold text-sm">
                    <span className="flex items-center gap-1">
                      <Heart className="h-4 w-4 fill-white" /> {post.likes_count}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4 fill-white" /> {post.comments_count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )
      )}

      {tab === "feed" && (
        <div className="max-w-xl mx-auto space-y-4">
          {posts.length === 0 ? (
            <div className="cx-card p-10 text-center text-slate-400">No posts published yet.</div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
              />
            ))
          )}
        </div>
      )}

      {tab === "saved" && (
        <div className="max-w-xl mx-auto space-y-4">
          {savedPosts.length === 0 ? (
            <div className="cx-card p-10 text-center text-slate-400">No saved posts yet.</div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {/* Post Modal */}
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
              onDeleted={(id) => {
                setPosts((prev) => prev.filter((p) => p.id !== id));
                setSelectedPost(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Followers / Following Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="cx-card max-w-md w-full p-5 space-y-4 max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{modalTitle}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-3">
              {modalUsers.length === 0 ? (
                <p className="text-sm text-slate-400">No users to show.</p>
              ) : (
                modalUsers.map((u) => (
                  <Link
                    key={u.id}
                    to={`/profile/${u.username}`}
                    onClick={() => setModalOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5"
                  >
                    <Avatar src={u.avatar} username={u.username} size="sm" />
                    <div>
                      <p className="text-sm font-semibold">{u.display_name || u.username}</p>
                      <p className="text-xs text-slate-400">@{u.username}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
