import Link from "next/link";
import { BriefcaseIcon } from "lucide-react";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex flex-col">
      <nav className="px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <BriefcaseIcon className="w-5 h-5 text-indigo-600" />
          <span className="font-bold text-slate-900 text-lg tracking-tight group-hover:text-indigo-600 transition-colors">
            Jagir
          </span>
          <span className="text-xs text-slate-400 ml-1">जागिर</span>
        </Link>
        <span className="text-xs text-slate-400">Setting up your profile</span>
      </nav>
      <div className="flex-1 flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
}
