import Link from "next/link";
import { BriefcaseIcon } from "lucide-react";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
      <nav className="px-6 py-4 flex items-center justify-between border-b border-zinc-200 bg-white">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
            <BriefcaseIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-zinc-900 text-base tracking-tight group-hover:text-indigo-600 transition-colors">Jagir</span>
          <span className="text-xs text-zinc-400 ml-0.5">जागिर</span>
        </Link>
        <span className="text-xs text-zinc-400 font-medium uppercase tracking-widest">Setup</span>
      </nav>
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
}
