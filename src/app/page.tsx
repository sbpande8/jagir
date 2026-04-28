import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BriefcaseIcon,
  TrendingUpIcon,
  SparklesIcon,
  CheckCircleIcon,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden">
      {/* Dot-grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle, #6366f1 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <BriefcaseIcon className="w-6 h-6 text-indigo-400" />
          <span className="text-xl font-bold tracking-tight">Jagir</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in">
            <Button
              variant="ghost"
              className="text-slate-300 hover:text-white hover:bg-white/10"
            >
              Sign In
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30">
              Get Started Free
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-20 pb-32">
        <Badge
          variant="outline"
          className="mb-8 border-indigo-500/50 bg-indigo-500/10 text-indigo-300 px-4 py-1.5 text-sm font-medium"
        >
          <SparklesIcon className="w-3.5 h-3.5 mr-2" />
          AI-powered job tracking
        </Badge>

        {/* Wordmark */}
        <div className="mb-6">
          <h1 className="text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-white leading-none">
            Jagir
          </h1>
          <p className="text-2xl sm:text-3xl font-light text-indigo-300 mt-2 tracking-widest">
            जागिर
          </p>
        </div>

        <p className="text-xl sm:text-2xl text-slate-400 max-w-xl mx-auto mb-3 leading-relaxed">
          Your job search,{" "}
          <span className="text-white font-semibold">organised.</span>
        </p>
        <p className="text-base text-slate-500 max-w-lg mx-auto mb-10">
          Discover relevant roles, track every application, and get AI-powered
          insights to land your next opportunity faster.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/sign-up">
            <Button
              size="lg"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base px-8 py-6 shadow-2xl shadow-indigo-600/40 rounded-xl"
            >
              Start for free
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button
              size="lg"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-white/10 hover:text-white text-base px-8 py-6 rounded-xl"
            >
              Sign in
            </Button>
          </Link>
        </div>

        <p className="mt-6 text-sm text-slate-600">
          No credit card required · Takes 2 minutes to set up
        </p>
      </main>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<TrendingUpIcon className="w-6 h-6 text-indigo-400" />}
            title="Jobs matched for you"
            description="We pull roles from top job boards and filter them to match your profile, experience, and location."
          />
          <FeatureCard
            icon={<CheckCircleIcon className="w-6 h-6 text-emerald-400" />}
            title="Track every application"
            description="One place for all your applications. Move them through the pipeline from Applied to Offer."
          />
          <FeatureCard
            icon={<SparklesIcon className="w-6 h-6 text-amber-400" />}
            title="AI that works for you"
            description="Analyse your fit for any role, generate tailored CVs, and get personalised insights."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-slate-600 text-sm">
        <p>
          © {new Date().getFullYear()} Jagir · Built for job-seekers, by
          job-seekers.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 text-left hover:border-indigo-500/40 transition-all duration-300">
      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
