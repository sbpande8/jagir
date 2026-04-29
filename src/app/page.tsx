import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BriefcaseIcon, TrendingUpIcon, SparklesIcon, CheckCircleIcon, ArrowRightIcon } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080810] text-white relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:64px_64px]" />
      <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-10%] w-[500px] h-[500px] bg-violet-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <BriefcaseIcon className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Jagir</span>
          <span className="text-xs text-zinc-600 font-normal ml-0.5">जागिर</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/sign-in">
            <Button variant="ghost" className="text-zinc-400 hover:text-white hover:bg-white/5 font-medium text-sm h-9">
              Sign in
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm h-9 px-5 rounded-lg shadow-lg shadow-indigo-600/25">
              Get started free
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-24">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-[0.2em] bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full mb-8">
            <SparklesIcon className="w-3.5 h-3.5" />
            AI-powered job tracking
          </span>
        </div>

        <h1 className="text-center text-6xl sm:text-7xl lg:text-[88px] font-black tracking-tighter leading-[0.88] mb-8 mx-auto max-w-4xl">
          Your job search,
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
            organised.
          </span>
        </h1>

        <p className="text-center text-lg text-zinc-400 max-w-lg mx-auto leading-relaxed mb-4">
          Discover relevant roles, track every application, and get AI-powered insights — all in one focused workspace.
        </p>
        <p className="text-center text-sm font-medium tracking-[0.4em] text-zinc-600 uppercase mb-12">
          जागिर &nbsp;·&nbsp; Meaning: employment
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
          <Link href="/sign-up">
            <Button size="lg" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/30">
              Start for free
              <ArrowRightIcon className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button size="lg" variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20 text-base h-12 px-7 rounded-xl backdrop-blur-sm">
              Sign in
            </Button>
          </Link>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {[
            {
              icon: <TrendingUpIcon className="w-5 h-5 text-indigo-400" />,
              title: "Jobs matched for you",
              desc: "Roles from top job boards filtered to your profile, experience, and location.",
              color: "indigo",
            },
            {
              icon: <CheckCircleIcon className="w-5 h-5 text-emerald-400" />,
              title: "Track every application",
              desc: "One pipeline for all applications — from Applied to Offer.",
              color: "emerald",
            },
            {
              icon: <SparklesIcon className="w-5 h-5 text-violet-400" />,
              title: "AI that works for you",
              desc: "Fit analysis, tailored CVs, and insights to get ahead.",
              color: "violet",
            },
          ].map(({ icon, title, desc, color }) => (
            <div key={title} className={`bg-white/[0.04] border border-white/[0.07] rounded-2xl p-6 hover:bg-white/[0.07] hover:border-${color}-500/30 transition-all group`}>
              <div className={`w-10 h-10 rounded-xl bg-${color}-500/15 flex items-center justify-center mb-4`}>
                {icon}
              </div>
              <h3 className="text-sm font-bold text-white mb-2">{title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-8 text-center text-zinc-600 text-xs">
        © {new Date().getFullYear()} Jagir · जागिर · Your job search, organised.
      </footer>
    </div>
  );
}
