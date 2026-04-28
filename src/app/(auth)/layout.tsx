import Link from "next/link";
import { BriefcaseIcon } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex flex-col">
      {/* Top bar */}
      <nav className="px-6 py-4 flex items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <BriefcaseIcon className="w-5 h-5 text-indigo-600" />
          <span className="font-bold text-slate-900 text-lg tracking-tight group-hover:text-indigo-600 transition-colors">
            Jagir
          </span>
          <span className="text-xs text-slate-400 ml-1">जागिर</span>
        </Link>
      </nav>

      {/* Centred card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Jagir
      </footer>
    </div>
  );
}
