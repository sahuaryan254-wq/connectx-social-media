import { Heart, MessageCircle, Sparkles, Star } from "lucide-react";
import ConnectXLogo from "./ConnectXLogo";

export default function AuthShowcase() {
  return (
    <div className="hidden lg:flex flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
      {/* Ambient soft background glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

      <div>
        <ConnectXLogo size={44} showText={true} />
      </div>

      <div className="my-auto py-8 flex flex-col items-center text-center space-y-10">
        <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-snug max-w-md">
          See everyday moments from your{" "}
          <span className="bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500 bg-clip-text text-transparent">
            close friends.
          </span>
        </h2>

        {/* Layered 3-Card Fanned IG Collage */}
        <div className="relative h-72 w-80 flex items-center justify-center">
          {/* Left tilted story card */}
          <div className="absolute -left-2 top-6 h-56 w-36 -rotate-12 rounded-3xl bg-gradient-to-br from-fuchsia-600 via-pink-500 to-rose-500 p-3 shadow-2xl border border-white/20 flex flex-col justify-between transition-transform hover:-rotate-6">
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-5 rounded-full bg-white/30" />
              <div className="h-2 w-12 rounded-full bg-white/40" />
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-20 rounded-full bg-white/50" />
              <div className="h-2 w-12 rounded-full bg-white/30" />
            </div>
          </div>

          {/* Right tilted story card */}
          <div className="absolute -right-2 top-8 h-56 w-36 rotate-12 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-500 to-cyan-400 p-3 shadow-2xl border border-white/20 flex flex-col justify-between transition-transform hover:rotate-6">
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-5 rounded-full bg-white/30" />
              <div className="h-2 w-12 rounded-full bg-white/40" />
            </div>
            <div className="flex justify-end">
              <Heart className="h-4 w-4 text-white fill-white/80" />
            </div>
          </div>

          {/* Center featured story card */}
          <div className="relative z-10 h-64 w-44 rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-rose-950 p-4 shadow-2xl border border-white/25 flex flex-col justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full ig-ring p-0.5">
                <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-white">
                  CX
                </div>
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold text-white leading-none">connectx.live</p>
                <p className="text-[9px] text-slate-300 mt-0.5">2m ago</p>
              </div>
            </div>

            <div className="my-auto flex flex-col items-center gap-2">
              <Sparkles className="h-9 w-9 text-amber-300" />
              <p className="text-xs font-semibold text-white/90">Live Stories & Reels</p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 h-7 rounded-full border border-white/30 bg-white/10 px-3 flex items-center text-[10px] text-white/70">
                Send message...
              </div>
              <Heart className="h-4 w-4 text-rose-400 fill-rose-400 shrink-0" />
            </div>
          </div>

          {/* Floating badges */}
          <div className="absolute -left-5 bottom-12 z-20 h-11 w-11 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-400 shadow-xl flex items-center justify-center -rotate-12">
            <Heart className="h-5 w-5 text-white fill-white" />
          </div>

          <div className="absolute -top-2 left-10 z-20 rounded-full bg-white text-slate-900 px-3 py-1 shadow-xl text-xs font-bold flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5 text-fuchsia-500" /> Live Chat
          </div>

          <div className="absolute -right-4 top-20 z-20 h-9 w-9 rounded-full bg-emerald-500 shadow-xl flex items-center justify-center rotate-12 ring-2 ring-white/80">
            <Star className="h-4 w-4 text-white fill-white" />
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        ConnectX Social Platform · Real-time Feed, Stories & Messaging
      </p>
    </div>
  );
}
