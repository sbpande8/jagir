import Link from "next/link";
import { BriefcaseIcon, CheckCircleIcon } from "lucide-react";

const PROOF_POINTS = [
  "Track every application in one pipeline",
  "AI-powered job matching to your profile",
  "Tailored CV generation for each role",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left — brand panel (desktop only) */}
      <div className="hidden lg:flex lg:w-[460px] xl:w-[520px] shrink-0 flex-col justify-between bg-[#18181B] text-white p-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(99,102,241,0.18)_0%,_transparent_60%)]" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center">
              <BriefcaseIcon className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Jagir</span>
            <span className="text-xs text-zinc-500 font-normal ml-0.5">जागिर</span>
          </Link>

          <h2 className="text-4xl font-black tracking-tighter leading-tight text-white mb-4">
            Land your next<br />
            <span className="text-indigo-400">job faster.</span>
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-10 max-w-xs">
            The focused workspace for your job search — tracking, matching, and AI in one place.
          </p>

          <ul className="space-y-3">
            {PROOF_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-sm text-zinc-300">
                <CheckCircleIcon className="w-4 h-4 text-indigo-400 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 border-t border-white/10 pt-6">
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium mb-3">Pipeline at a glance</p>
          <div className="space-y-2">
            {[
              { label: "Applied", color: "bg-indigo-500", w: "60%" },
              { label: "Interview", color: "bg-amber-500", w: "35%" },
              { label: "Offer", color: "bg-emerald-500", w: "15%" },
            ].map(({ label, color, w }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xs text-zinc-500 w-14">{label}</span>
                <div className="flex-1 h-1 bg-white/10 rounded-full">
                  <div className={`h-full ${color} rounded-full opacity-80`} style={{ width: w }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col bg-[#0A0A12] relative overflow-hidden">
        {/* Glow spots */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

        {/* Mobile nav */}
        <nav className="lg:hidden px-6 py-4 border-b border-white/10 bg-black/20 backdrop-blur-sm flex items-center gap-2.5 relative z-10">
          <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
            <BriefcaseIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white">Jagir</span>
          <span className="text-xs text-zinc-400">जागिर</span>
        </nav>

        <div className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
          <div className="w-full max-w-sm">
            <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
              {children}
            </div>
          </div>
        </div>

        <footer className="py-4 text-center text-xs text-zinc-600 border-t border-white/10 relative z-10">
          © {new Date().getFullYear()} Jagir
        </footer>
      </div>
    </div>
  );
}
