import { Link } from "react-router-dom";
import { ArrowRight, Flame, Lock, MessageCircle, Share2, Zap } from "lucide-react";

export default function LandingPage() {
  const highlights = [
    {
      icon: Flame,
      title: "Real-Time Feed & Stories",
      desc: "Share photos, videos, and 24-hour expiring stories with instant engagement.",
    },
    {
      icon: MessageCircle,
      title: "Live Direct Messaging",
      desc: "WebSocket-powered 1-to-1 chat and real-time notifications via Django Channels.",
    },
    {
      icon: Lock,
      title: "Cloud-Native & GitOps Ready",
      desc: "Built for Kubernetes, Argo CD, Prometheus, Grafana, and Loki observability.",
    },
    {
      icon: Share2,
      title: "Explore & Connect",
      desc: "Discover trending creators, search posts, follow friends, and build your network.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex flex-col">
      <header className="border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-orange-500 flex items-center justify-center text-black font-black">
            CX
          </div>
          <span className="text-xl font-bold">
            Connect<span className="text-orange-500">X</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="cx-btn-secondary">
            Sign in
          </Link>
          <Link to="/register" className="cx-btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-16 space-y-16">
        <section className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold text-orange-400">
              <Zap className="h-3.5 w-3.5" /> Next-Gen Social Platform
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Share moments, spark conversations,{" "}
              <span className="text-orange-500">connect globally.</span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed">
              ConnectX combines fast photo and video feeds, 24-hour stories, and real-time direct
              messaging inside a sleek black-and-orange experience backed by production Kubernetes
              infrastructure.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="cx-btn-primary px-6 py-3 text-base">
                Create your account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="cx-btn-secondary px-6 py-3 text-base">
                Log in to ConnectX
              </Link>
            </div>
          </div>

          <div className="cx-card p-6 space-y-4 bg-gradient-to-br from-[#141418] to-[#0d0d11]">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-orange-500 text-black font-bold flex items-center justify-center">
                  CX
                </div>
                <div>
                  <p className="font-semibold text-sm">ConnectX Live Stream</p>
                  <p className="text-xs text-zinc-400">Real-time Social Graph</p>
                </div>
              </div>
              <span className="text-xs rounded-full bg-emerald-500/15 text-emerald-400 px-2.5 py-1 font-medium">
                Online
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {highlights.map((h) => {
                const Icon = h.icon;
                return (
                  <div key={h.title} className="rounded-xl border border-zinc-800 bg-[#09090b] p-4 space-y-2">
                    <Icon className="h-5 w-5 text-orange-500" />
                    <h3 className="text-sm font-semibold">{h.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{h.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/80 py-6 text-center text-xs text-zinc-500">
        ConnectX Platform · Powered by React, Django, Channels, PostgreSQL, Redis, Kubernetes & Argo CD
      </footer>
    </div>
  );
}
