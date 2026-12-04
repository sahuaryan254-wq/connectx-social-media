import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Bookmark, Edit3, Grid, Link as LinkIcon, List, MapPin, MessageCircle, X } from "lucide-react";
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
  const [tab, setTab] = useState("posts");
  const [modalTitle, setModalTitle] = useState("");
  const [modalUsers, setModalUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const isMe = user?.username === username;

  useEffect(() => {
    setLoading(true);
    setTab("posts");
    Promise.all([profileApi.getByUsername(username), postApi.byUsername(username)])
      .then(([profRes, postsRes]) => {
        setProfile(profRes.data);
        setPosts(postsRes.data.results || postsRes.data);
      })
      .finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    if (tab === "saved" && isMe) {
      postApi.saved().then((res) => setSavedPosts(res.data.results || res.data)).catch(() => { });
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
    return <div className="cx-card p-8 text-center text-zinc-400">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="cx-card p-8 text-center text-red-400">Profile not found.</div>;
  }

  const mediaItems = posts.flatMap((p) => p.media || []);

  return (
    <div className="space-y-6">
      <div className="cx-card overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-zinc-900 via-orange-950/40 to-zinc-900">
          {profile.cover_image && (
            <img src={profile.cover_image} alt="Cover" className="w-full h-full object-cover" />
          )}
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-10 mb-4">
            <Avatar src={profile.avatar} username={profile.username} size="xl" />
            <div className="flex gap-2">
              {isMe ? (
                <Link to="/profile/edit" className="cx-btn-secondary">
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </Link>
              ) : (
                <>
                  <button
                    onClick={handleFollow}
                    className={profile.is_following ? "cx-btn-secondary" : "cx-btn-primary"}
                  >
                    {profile.is_following ? "Following" : "Follow"}
                  </button>
                  <button onClick={handleMessage} className="cx-btn-secondary">
                    <MessageCircle className="h-4 w-4" /> Message
                  </button>
                </>
              )}
            </div>
          </div>

          <h1 className="text-xl font-bold text-white">{profile.display_name || profile.username}</h1>
          <p className="text-sm text-zinc-400">@{profile.username}</p>

          {profile.bio && <p className="mt-3 text-sm text-zinc-200">{profile.bio}</p>}

          <div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-400">
            {profile.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-orange-500" /> {profile.location}
              </span>
            )}
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-orange-400 hover:underline"
              >
                <LinkIcon className="h-3.5 w-3.5" /> {profile.website}
              </a>
            )}
          </div>

          <div className="mt-5 flex gap-6 border-t border-zinc-800 pt-4 text-sm">
            <span>
              <strong className="text-white">{profile.posts_count}</strong>{" "}
              <span className="text-zinc-400">Posts</span>
            </span>
            <button onClick={() => openFollowModal("followers")} className="hover:underline">
              <strong className="text-white">{profile.followers_count}</strong>{" "}
              <span className="text-zinc-400">Followers</span>
            </button>
            <button onClick={() => openFollowModal("following")} className="hover:underline">
              <strong className="text-white">{profile.following_count}</strong>{" "}
              <span className="text-zinc-400">Following</span>
            </button>
          </div>
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="flex gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setTab("posts")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium ${tab === "posts" ? "bg-orange-500 text-black font-semibold" : "text-zinc-400 hover:text-white"
            }`}
        >
          <List className="h-4 w-4" /> Posts
        </button>
        <button
          onClick={() => setTab("media")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium ${tab === "media" ? "bg-orange-500 text-black font-semibold" : "text-zinc-400 hover:text-white"
            }`}
        >
          <Grid className="h-4 w-4" /> Media ({mediaItems.length})
        </button>
        {isMe && (
          <button
            onClick={() => setTab("saved")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium ${tab === "saved" ? "bg-orange-500 text-black font-semibold" : "text-zinc-400 hover:text-white"
              }`}
          >
            <Bookmark className="h-4 w-4" /> Saved
          </button>
        )}
      </div>

      {tab === "posts" && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="cx-card p-8 text-center text-zinc-500">No posts published yet.</div>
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

      {tab === "media" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {mediaItems.length === 0 ? (
            <div className="col-span-full cx-card p-8 text-center text-zinc-500">No media uploads yet.</div>
          ) : (
            mediaItems.map((m) =>
              m.media_type === "video" ? (
                <video key={m.id} src={m.url} controls className="aspect-square w-full rounded-xl bg-black object-cover" />
              ) : (
                <img
                  key={m.id}
                  src={m.url}
                  alt="Media"
                  className="aspect-square w-full rounded-xl object-cover border border-zinc-800"
                />
              )
            )
          )}
        </div>
      )}

      {tab === "saved" && (
        <div className="space-y-4">
          {savedPosts.length === 0 ? (
            <div className="cx-card p-8 text-center text-zinc-500">No saved posts yet.</div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="cx-card max-w-md w-full p-5 space-y-4 max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{modalTitle}</h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-3">
              {modalUsers.length === 0 ? (
                <p className="text-sm text-zinc-500">No users to show.</p>
              ) : (
                modalUsers.map((u) => (
                  <Link
                    key={u.id}
                    to={`/profile/${u.username}`}
                    onClick={() => setModalOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900"
                  >
                    <Avatar src={u.avatar} username={u.username} size="sm" />
                    <div>
                      <p className="text-sm font-semibold">{u.display_name || u.username}</p>
                      <p className="text-xs text-zinc-400">@{u.username}</p>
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
