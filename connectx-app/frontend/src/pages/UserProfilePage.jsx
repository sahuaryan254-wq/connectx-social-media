import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapPin, Link as LinkIcon, MessageCircle, Edit3 } from "lucide-react";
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([profileApi.getByUsername(username), postApi.byUsername(username)])
      .then(([profRes, postsRes]) => {
        setProfile(profRes.data);
        setPosts(postsRes.data.results || postsRes.data);
      })
      .finally(() => setLoading(false));
  }, [username]);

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

  if (loading) {
    return <div className="cx-card p-8 text-center text-zinc-400">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="cx-card p-8 text-center text-red-400">Profile not found.</div>;
  }

  const isMe = user?.username === profile.username;

  return (
    <div className="space-y-6">
      <div className="cx-card overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-zinc-900 via-orange-950/40 to-zinc-900">
          {profile.cover_image && (
            <img
              src={profile.cover_image}
              alt="Cover"
              className="w-full h-full object-cover"
            />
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
            <span>
              <strong className="text-white">{profile.followers_count}</strong>{" "}
              <span className="text-zinc-400">Followers</span>
            </span>
            <span>
              <strong className="text-white">{profile.following_count}</strong>{" "}
              <span className="text-zinc-400">Following</span>
            </span>
          </div>
        </div>
      </div>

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
    </div>
  );
}
