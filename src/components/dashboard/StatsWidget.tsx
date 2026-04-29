import Link from "next/link";
import { ClipboardListIcon, CalendarIcon, TrophyIcon, XCircleIcon } from "lucide-react";

interface StatusCounts {
  applied: number;
  recruiter_screen: number;
  interview_loop: number;
  offer: number;
  rejection: number;
}

export function StatsWidget({ counts }: { counts: StatusCounts }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const stats = [
    {
      label: "Applied",
      value: counts.applied + counts.recruiter_screen,
      icon: <ClipboardListIcon className="w-4 h-4" />,
      color: "text-indigo-400",
      bg: "bg-indigo-500/20",
    },
    {
      label: "Interviews",
      value: counts.interview_loop,
      icon: <CalendarIcon className="w-4 h-4" />,
      color: "text-amber-400",
      bg: "bg-amber-500/20",
    },
    {
      label: "Offers",
      value: counts.offer,
      icon: <TrophyIcon className="w-4 h-4" />,
      color: "text-emerald-400",
      bg: "bg-emerald-500/20",
    },
    {
      label: "Rejections",
      value: counts.rejection,
      icon: <XCircleIcon className="w-4 h-4" />,
      color: "text-red-400",
      bg: "bg-red-500/20",
    },
  ];

  return (
    <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardListIcon className="w-4 h-4 text-zinc-500" />
          <h2 className="text-sm font-bold text-white tracking-tight">My Applications</h2>
        </div>
        <Link href="/applications" className="text-xs text-indigo-400 font-semibold hover:text-indigo-300">
          View all →
        </Link>
      </div>

      {total === 0 ? (
        <div className="px-6 py-8 text-center">
          <p className="text-sm text-zinc-500">No applications yet.</p>
          <Link href="/applications" className="text-xs text-indigo-400 font-semibold hover:underline mt-1 inline-block">
            Add your first one →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-4 divide-x divide-white/[0.07]">
          {stats.map((s) => (
            <div key={s.label} className="px-4 py-5 text-center">
              <div className={`w-8 h-8 rounded-lg ${s.bg} ${s.color} flex items-center justify-center mx-auto mb-2`}>
                {s.icon}
              </div>
              <p className={`text-2xl font-black tracking-tight ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
