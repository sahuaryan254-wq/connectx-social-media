import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

export default function StoryBar({ stories = [] }) {
  const { user } = useAuth();

  return (
    <div className="cx-card px-4 py-4 flex items-center gap-4 overflow-x-auto no-scrollbar">
      {/* Your Story Circle */}
      <Link to="/stories" className="flex flex-col items-center gap-1.5 shrink-0 group">
        <div className="relative">
          <div className="p-[2px] rounded-full border border-[var(--cx-border)]">
            <Avatar src={user?.avatar} username={user?.username} size="lg" />
          </div>
          <span className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white flex items-center justify-center ring-2 ring-[var(--cx-card)]">
            <Plus className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        </div>
        <span className="text-[11px] text-slate-400 group-hover:text-[var(--cx-text)]">
          Your story
        </span>
      </Link>

      {stories.map((story) => (
        <Link
          key={story.id}
          to="/stories"
          className="flex flex-col items-center gap-1.5 shrink-0 group"
        >
          <div className="p-[2.5px] rounded-full ig-ring group-hover:scale-105 transition-transform">
            <div className="p-[2.5px] bg-[var(--cx-card)] rounded-full">
              <Avatar src={story.author?.avatar} username={story.author?.username} size="lg" />
            </div>
          </div>
          <span className="text-[11px] text-slate-300 max-w-[68px] truncate">
            {story.author?.username}
          </span>
        </Link>
      ))}
    </div>
  );
}
