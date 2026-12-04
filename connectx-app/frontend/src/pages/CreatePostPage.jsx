import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, Send } from "lucide-react";
import { postApi } from "../api/endpoints";

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles(selected);
    setPreviews(
      selected.map((f) => ({
        url: URL.createObjectURL(f),
        isVideo: f.type.startsWith("video/"),
        name: f.name,
      }))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && files.length === 0) {
      setError("Add a caption or at least one photo/video.");
      return;
    }
    setSubmitting(true);
    setError("");
    const fd = new FormData();
    fd.append("caption", caption);
    fd.append("visibility", visibility);
    files.forEach((f) => fd.append("uploaded_media", f));

    try {
      await postApi.create(fd);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to publish post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cx-card p-6 w-full max-w-3xl mx-auto space-y-5">
      <h1 className="text-xl font-bold">Create Post</h1>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          rows={4}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="What's happening on ConnectX? Use #hashtags..."
          className="cx-input"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="cx-btn-secondary cursor-pointer">
            <ImagePlus className="h-4 w-4 text-cyan-400" />
            Add Images / Videos
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="cx-input w-auto"
          >
            <option value="public">Public</option>
            <option value="followers">Followers Only</option>
          </select>
        </div>

        {previews.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3">
            {previews.map((p) =>
              p.isVideo ? (
                <video key={p.url} src={p.url} controls className="rounded-xl max-h-64 w-full bg-black" />
              ) : (
                <img
                  key={p.url}
                  src={p.url}
                  alt={p.name}
                  className="rounded-xl max-h-64 w-full object-cover border border-[var(--cx-border)]"
                />
              )
            )}
          </div>
        )}

        <button type="submit" disabled={submitting} className="cx-btn-primary w-full">
          <Send className="h-4 w-4" />
          {submitting ? "Publishing..." : "Publish Post"}
        </button>
      </form>
    </div>
  );
}
