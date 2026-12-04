import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Heart, MessageSquare, Pencil, Share2, Trash2 } from "lucide-react";
import { postApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

function renderCaptionWithHashtags(text) {
  if (!text) return null;
  const parts = text.split(/(#[A-Za-z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("#") && part.length > 1) {
      const tag = part.slice(1).toLowerCase();
      return (
        <Link
          key={idx}
          to={`/explore?hashtag=${encodeURIComponent(tag)}`}
          className="text-orange-400 hover:underline font-medium"
        >
          {part}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.is_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [saved, setSaved] = useState(Boolean(post.is_saved));
  const [caption, setCaption] = useState(post.caption || "");
  const [editing, setEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || "");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [commentsCount, setCommentsCount] = useState(post.comments_count);
  const [busy, setBusy] = useState(false);

  const handleToggleLike = async () => {
    try {
      const res = await postApi.toggleLike(post.id);
      setLiked(res.data.liked);
      setLikesCount(res.data.likes_count);
    } catch {
      // ignore
    }
  };

  const handleToggleSave = async () => {
    try {
      const res = await postApi.toggleSave(post.id);
      setSaved(res.data.saved);
    } catch {
      // ignore
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await postApi.update(post.id, { caption: editCaption });
      setCaption(res.data.caption);
      setEditing(false);
    } catch {
      // ignore
    }
  };

  const loadComments = async () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next && comments.length === 0) {
      try {
        const res = await postApi.comments(post.id);
        setComments(res.data.results || res.data);
      } catch {
        // ignore
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || busy) return;
    setBusy(true);
    try {
      const res = await postApi.addComment(post.id, commentText.trim(), replyTo?.id || null);
      setComments((prev) => [...prev, res.data]);
      setCommentsCount((c) => c + 1);
      setCommentText("");
      setReplyTo(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await postApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setCommentsCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const quote = window.prompt("Add a caption for your repost (optional):", "");
    if (quote === null) return;
    try {
      await postApi.share(post.id, quote);
      if (onUpdated) onUpdated();
    } catch {
      // ignore
    }
  };

  const handleDelete = async () => {
    try {
      await postApi.remove(post.id);
      if (onDeleted) onDeleted(post.id);
    } catch {
      // ignore
    }
  };

  const isOwner = user?.id === post.author?.id;

  return (
    <article className="cx-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-3">
          <Avatar src={post.author?.avatar} username={post.author?.username} />
          <div>
            <p className="text-sm font-semibold text-white hover:text-orange-400">
              {post.author?.display_name || post.author?.username}
            </p>
            <p className="text-xs text-zinc-400">
              @{post.author?.username} · {new Date(post.created_at).toLocaleString()}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setEditCaption(caption);
                setEditing((v) => !v);
              }}
              title="Edit post"
              className="p-2 text-zinc-500 hover:text-orange-400 rounded-lg hover:bg-zinc-900"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={handleDelete}
              title="Delete post"
              className="p-2 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-zinc-900"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSaveEdit} className="space-y-2">
          <textarea
            rows={3}
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            className="cx-input"
          />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setEditing(false)} className="cx-btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary text-xs">
              Save
            </button>
          </div>
        </form>
      ) : (
        caption && <p className="text-sm text-zinc-100 whitespace-pre-line">{renderCaptionWithHashtags(caption)}</p>
      )}

      {post.shared_post_detail && (
        <div className="rounded-xl border border-zinc-800 bg-[#0d0d11] p-3.5 space-y-2">
          <p className="text-xs text-orange-400 font-semibold">
            Reposted from @{post.shared_post_detail.author?.username}
          </p>
          <p className="text-sm text-zinc-300">{post.shared_post_detail.caption}</p>
        </div>
      )}

      {post.media?.length > 0 && (
        <div className="grid gap-2">
          {post.media.map((m) =>
            m.media_type === "video" ? (
              <video
                key={m.id}
                src={m.url}
                controls
                className="w-full max-h-[480px] rounded-xl bg-black object-contain"
              />
            ) : (
              <img
                key={m.id}
                src={m.url}
                alt="Post media"
                className="w-full max-h-[520px] rounded-xl object-cover border border-zinc-800"
              />
            )
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-sm">
        <div className="flex items-center gap-6">
          <button
            onClick={handleToggleLike}
            className={`flex items-center gap-1.5 transition ${
              liked ? "text-orange-500 font-semibold" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Heart className={`h-5 w-5 ${liked ? "fill-orange-500" : ""}`} />
            <span>{likesCount}</span>
          </button>

          <button
            onClick={loadComments}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition"
          >
            <MessageSquare className="h-5 w-5" />
            <span>{commentsCount}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-orange-400 transition"
          >
            <Share2 className="h-5 w-5" />
            <span>{post.shares_count || 0}</span>
          </button>
        </div>

        <button
          onClick={handleToggleSave}
          title={saved ? "Unsave post" : "Save post"}
          className={`transition ${saved ? "text-orange-500" : "text-zinc-400 hover:text-white"}`}
        >
          <Bookmark className={`h-5 w-5 ${saved ? "fill-orange-500" : ""}`} />
        </button>
      </div>

      {commentsOpen && (
        <div className="pt-3 border-t border-zinc-800/80 space-y-3">
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-xs text-zinc-500">No comments yet. Start the conversation!</p>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className={`flex gap-2.5 text-sm ${c.parent ? "pl-8" : ""}`}
                >
                  <Avatar src={c.author?.avatar} username={c.author?.username} size="sm" />
                  <div className="bg-zinc-900 rounded-xl px-3 py-2 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/profile/${c.author?.username}`}
                        className="font-semibold text-xs text-orange-400 hover:underline"
                      >
                        @{c.author?.username}
                      </Link>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                        <button
                          type="button"
                          onClick={() => setReplyTo(c)}
                          className="hover:text-orange-400"
                        >
                          Reply
                        </button>
                        {c.author?.id === user?.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(c.id)}
                            className="hover:text-red-400"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-zinc-200 text-sm mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {replyTo && (
            <div className="flex items-center justify-between text-xs text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg">
              <span>Replying to @{replyTo.author?.username}</span>
              <button type="button" onClick={() => setReplyTo(null)} className="text-zinc-400 hover:text-white">
                Cancel
              </button>
            </div>
          )}

          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={replyTo ? `Reply to @${replyTo.author?.username}...` : "Write a comment..."}
              className="cx-input"
            />
            <button type="submit" disabled={busy} className="cx-btn-primary shrink-0">
              Post
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
