import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import Avatar from "./Avatar";

export default function StoryBar({ stories = [] }) {
  return (
    <div className="cx-card p-4 flex items-center gap-4 overflow-x-auto">
      <Link to="/stories" className="flex flex-col items-center gap-1.5 shrink-0">
        <div className="h-14 w-14 rounded-full border-2 border-dashed border-indigo-400 flex items-center justify-center text-indigo-400 hover:bg-indigo-500/10 transition">
          <Plus className="h-6 w-6" />
        </div>
        <span className="text-xs text-slate-400">Your Story</span>
      </Link>

      {stories.map((story) => (
        <Link
          key={story.id}
          to="/stories"
          className="flex flex-col items-center gap-1.5 shrink-0 group"
        >
          <div className="p-0.5 rounded-full bg-gradient-to-tr from-indigo-500 via-fuchsia-500 to-cyan-400">
            <div className="p-0.5 bg-[var(--cx-card)] rounded-full">
              <Avatar src={story.author?.avatar} username={story.author?.username} size="md" />
            </div>
          </div>
          <span className="text-xs text-slate-400 max-w-[64px] truncate group-hover:text-cyan-400">
            @{story.author?.username}
          </span>
        </Link>
      ))}
    </div>
  );
}
