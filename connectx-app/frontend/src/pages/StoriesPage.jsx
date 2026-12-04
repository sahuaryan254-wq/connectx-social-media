import { useEffect, useState } from "react";
import { Eye, Flame, Trash2, Upload } from "lucide-react";
import { storyApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";

export default function StoriesPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [activeStory, setActiveStory] = useState(null);
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadStories = () => {
    storyApi.list().then((res) => {
      const list = res.data.results || res.data;
      setStories(list);
      if (list.length > 0) {
        handleOpenStory(list[0]);
      } else {
        setActiveStory(null);
      }
    });
  };

  useEffect(() => {
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenStory = async (story) => {
    setActiveStory(story);
    try {
      const res = await storyApi.markViewed(story.id);
      setStories((prev) =>
        prev.map((s) => (s.id === story.id ? { ...s, views_count: res.data.views_count } : s))
      );
    } catch {
      // ignore
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("media_file", file);
    fd.append("caption", caption);
    try {
      await storyApi.create(fd);
      setFile(null);
      setCaption("");
      loadStories();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    await storyApi.remove(id);
    loadStories();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Flame className="h-6 w-6 text-cyan-400" />
        <div>
          <h1 className="text-xl font-bold">Stories</h1>
          <p className="text-xs text-slate-400">Ephemeral 24-hour photo & video moments</p>
        </div>
      </div>

      <form onSubmit={handleUpload} className="cx-card p-5 grid sm:grid-cols-3 gap-3 items-center">
        <input
          type="file"
          accept="image/*,video/*"
          required
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="cx-input"
        />
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Story caption (optional)"
          className="cx-input"
        />
        <button type="submit" disabled={uploading} className="cx-btn-primary">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Post Story"}
        </button>
      </form>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="cx-card p-4 space-y-2 max-h-[480px] overflow-y-auto">
          <h2 className="text-xs font-bold uppercase text-slate-400 px-2">Active Stories</h2>
          {stories.length === 0 ? (
            <p className="text-xs text-slate-400 p-2">No active stories right now.</p>
          ) : (
            stories.map((s) => (
              <button
                key={s.id}
                onClick={() => handleOpenStory(s)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                  activeStory?.id === s.id
                    ? "bg-indigo-500/20 border border-indigo-500/50"
                    : "hover:bg-indigo-500/10"
                }`}
              >
                <Avatar src={s.author?.avatar} username={s.author?.username} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">@{s.author?.username}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {new Date(s.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="md:col-span-2 cx-card p-6 flex flex-col items-center justify-center min-h-[380px]">
          {activeStory ? (
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar src={activeStory.author?.avatar} username={activeStory.author?.username} size="sm" />
                  <span className="font-semibold text-sm">@{activeStory.author?.username}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Eye className="h-4 w-4 text-cyan-400" /> {activeStory.views_count} views
                  </span>
                  {activeStory.author?.id === user?.id && (
                    <button
                      onClick={() => handleDelete(activeStory.id)}
                      className="text-slate-400 hover:text-rose-400"
                      title="Delete story"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {activeStory.media_type === "video" ? (
                <video
                  src={activeStory.media_url}
                  controls
                  autoPlay
                  className="w-full max-h-[420px] rounded-xl bg-black"
                />
              ) : (
                <img
                  src={activeStory.media_url}
                  alt="Story"
                  className="w-full max-h-[420px] rounded-xl object-contain bg-black"
                />
              )}

              {activeStory.caption && (
                <p className="text-sm text-center">{activeStory.caption}</p>
              )}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">Select a story to view</p>
          )}
        </div>
      </div>
    </div>
  );
}
