import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import Avatar from "./Avatar";

export default function StoryBar({ stories = [] }) {
  return (
    <div className="cx-card p-4 flex items-center gap-4 overflow-x-auto">
      <Link to="/stories" className="flex flex-col items-center gap-1.5 shrink-0">
        <div className="h-14 w-14 rounded-full border-2 border-dashed border-orange-500 flex items-center justify-center text-orange-500 hover:bg-orange-500/10">
          <Plus className="h-6 w-6" />
        </div>
        <span className="text-xs text-zinc-400">Your Story</span>
      </Link>

      {stories.map((story) => (
        <Link
          key={story.id}
          to="/stories"
          className="flex flex-col items-center gap-1.5 shrink-0 group"
        >
          <div className="p-0.5 rounded-full bg-gradient-to-tr from-orange-500 to-amber-300">
            <div className="p-0.5 bg-[#121216] rounded-full">
              <Avatar src={story.author?.avatar} username={story.author?.username} size="md" />
            </div>
          </div>
          <span className="text-xs text-zinc-300 max-w-[64px] truncate group-hover:text-orange-400">
            @{story.author?.username}
          </span>
        </Link>
      ))}
    </div>
  );
}
