import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save } from "lucide-react";
import { profileApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";

export default function EditProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    location: "",
    website: "",
    is_private: false,
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    profileApi.getMine().then((res) => {
      const p = res.data;
      setForm({
        display_name: p.display_name || "",
        bio: p.bio || "",
        location: p.location || "",
        website: p.website || "",
        is_private: Boolean(p.is_private),
      });
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const fd = new FormData();
    fd.append("display_name", form.display_name);
    fd.append("bio", form.bio);
    fd.append("location", form.location);
    fd.append("website", form.website);
    fd.append("is_private", String(form.is_private));
    if (avatarFile) fd.append("avatar", avatarFile);
    if (coverFile) fd.append("cover_image", coverFile);

    try {
      await profileApi.updateMine(fd);
      await refreshUser();
      setMessage("Profile updated!");
      navigate(`/profile/${user?.username}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cx-card p-6 space-y-5 w-full max-w-3xl mx-auto">
      <h1 className="text-xl font-bold">Edit Profile</h1>
      {message && <p className="text-sm text-emerald-400">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-400">Display Name</label>
          <input
            type="text"
            value={form.display_name}
            onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            className="cx-input"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-zinc-400">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="cx-input"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="cx-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400">Website</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://..."
              className="cx-input"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400">Profile Picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              className="cx-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              className="cx-input"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={form.is_private}
            onChange={(e) => setForm({ ...form, is_private: e.target.checked })}
            className="rounded border-zinc-700 bg-zinc-900 text-orange-500"
          />
          Private account (only followers see posts)
        </label>

        <button type="submit" disabled={saving} className="cx-btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
