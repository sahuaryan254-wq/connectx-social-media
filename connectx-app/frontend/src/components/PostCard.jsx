import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Heart, MessageCircle, MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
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
          className="text-fuchsia-400 hover:underline font-medium"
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
  const [heartBurst, setHeartBurst] = useState(false);
  const [saved, setSaved] = useState(Boolean(post.is_saved));
  const [caption, setCaption] = useState(post.caption || "");
  const [menuOpen, setMenuOpen] = useState(false);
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

  const handleDoubleTap = async () => {
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 750);
    if (!liked) {
      await handleToggleLike();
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
      if (!commentsOpen) setCommentsOpen(true);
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
    <article className="cx-card overflow-hidden">
      {/* IG Post Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-3">
          <div className="p-[2px] rounded-full ig-ring">
            <div className="p-[1.5px] bg-[var(--cx-card)] rounded-full">
              <Avatar src={post.author?.avatar} username={post.author?.username} size="sm" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight hover:text-rose-400">
              {post.author?.username}
            </p>
            <p className="text-[11px] text-slate-400">
              {new Date(post.created_at).toLocaleDateString()} ·{" "}
              {new Date(post.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="p-1.5 rounded-full text-slate-400 hover:bg-white/10"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1 w-36 cx-card py-1.5 z-20 shadow-xl">
                <button
                  onClick={() => {
                    setEditCaption(caption);
                    setEditing(true);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs flex items-center gap-2 hover:bg-white/5"
                >
                  <Pencil className="h-3.5 w-3.5 text-amber-400" /> Edit caption
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full px-3 py-2 text-left text-xs text-rose-400 flex items-center gap-2 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* IG Media Surface with Double-Tap Like */}
      {post.media?.length > 0 && (
        <div
          onDoubleClick={handleDoubleTap}
          className="relative bg-black select-none cursor-pointer"
        >
          {post.media.map((m) =>
            m.media_type === "video" ? (
              <video
                key={m.id}
                src={m.url}
                controls
                className="w-full max-h-[560px] object-contain mx-auto"
              />
            ) : (
              <img
                key={m.id}
                src={m.url}
                alt="Post media"
                className="w-full max-h-[580px] object-cover"
              />
            )
          )}

          {heartBurst && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Heart className="h-24 w-24 text-white fill-rose-500 drop-shadow-2xl animate-heart-pop" />
            </div>
          )}
        </div>
      )}

      {/* Body & Actions */}
      <div className="px-4 py-3 space-y-2.5">
        {/* Text-only caption if no media */}
        {(!post.media || post.media.length === 0) && !editing && caption && (
          <p className="text-[15px] leading-relaxed py-1 whitespace-pre-line">
            {renderCaptionWithHashtags(caption)}
          </p>
        )}

        {post.shared_post_detail && (
          <div className="rounded-xl border border-[var(--cx-border)] bg-[var(--cx-input)] p-3 space-y-1">
            <p className="text-xs text-fuchsia-400 font-semibold">
              Reposted from @{post.shared_post_detail.author?.username}
            </p>
            <p className="text-sm text-slate-300">{post.shared_post_detail.caption}</p>
          </div>
        )}

        {/* IG Icon Bar */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleLike}
              className={`transition-transform active:scale-125 ${
                liked ? "text-rose-500" : "hover:text-slate-400"
              }`}
              title="Like"
            >
              <Heart className={`h-6 w-6 ${liked ? "fill-rose-500" : ""}`} />
            </button>

            <button
              onClick={loadComments}
              className="hover:text-slate-400 transition"
              title="Comments"
            >
              <MessageCircle className="h-6 w-6" />
            </button>

            <button
              onClick={handleShare}
              className="hover:text-slate-400 transition flex items-center gap-1 text-xs"
              title="Share / Repost"
            >
              <Send className="h-6 w-6" />
              {post.shares_count > 0 && <span>{post.shares_count}</span>}
            </button>
          </div>

          <button
            onClick={handleToggleSave}
            className={`transition-transform active:scale-110 ${
              saved ? "text-amber-400" : "hover:text-slate-400"
            }`}
            title={saved ? "Unsave" : "Save"}
          >
            <Bookmark className={`h-6 w-6 ${saved ? "fill-amber-400" : ""}`} />
          </button>
        </div>

        {/* Likes Count */}
        <p className="text-sm font-bold">
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </p>

        {/* Editing Form */}
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-2">
            <textarea
              rows={2}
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
          post.media?.length > 0 &&
          caption && (
            <p className="text-sm leading-snug">
              <Link to={`/profile/${post.author?.username}`} className="font-bold mr-2 hover:underline">
                {post.author?.username}
              </Link>
              {renderCaptionWithHashtags(caption)}
            </p>
          )
        )}

        {/* View Comments Trigger */}
        {commentsCount > 0 && !commentsOpen && (
          <button onClick={loadComments} className="text-xs text-slate-400 hover:text-slate-200">
            View all {commentsCount} comments
          </button>
        )}

        {/* Comments List */}
        {commentsOpen && (
          <div className="space-y-2 max-h-52 overflow-y-auto pt-1">
            {comments.map((c) => (
              <div key={c.id} className={`flex items-start gap-2 text-sm ${c.parent ? "pl-6" : ""}`}>
                <Avatar src={c.author?.avatar} username={c.author?.username} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="leading-snug">
                    <Link to={`/profile/${c.author?.username}`} className="font-bold mr-1.5 hover:underline">
                      {c.author?.username}
                    </Link>
                    <span>{c.content}</span>
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                    <button type="button" onClick={() => setReplyTo(c)} className="hover:text-fuchsia-400">
                      Reply
                    </button>
                    {c.author?.id === user?.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        className="hover:text-rose-400"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {replyTo && (
          <div className="flex items-center justify-between text-xs text-fuchsia-400 bg-fuchsia-500/10 px-3 py-1 rounded-lg">
            <span>Replying to @{replyTo.author?.username}</span>
            <button type="button" onClick={() => setReplyTo(null)} className="text-slate-400">
              Cancel
            </button>
          </div>
        )}

        {/* Inline IG Add Comment Bar */}
        <form
          onSubmit={handleAddComment}
          className="flex items-center gap-2 pt-2 border-t border-[var(--cx-border)]"
        >
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={replyTo ? `Reply to @${replyTo.author?.username}...` : "Add a comment..."}
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder-slate-400"
          />
          {commentText.trim() && (
            <button
              type="submit"
              disabled={busy}
              className="text-sm font-bold text-rose-400 hover:text-rose-300"
            >
              Post
            </button>
          )}
        </form>
      </div>
    </article>
  );
}
