"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPinIcon, ExternalLinkIcon, Loader2Icon, BriefcaseIcon } from "lucide-react";
import { normaliseJobs, type NormalisedJob } from "@/lib/jobs";

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

const SOURCE_BADGE: Record<string, string> = {
  reed: "bg-red-500/15 text-red-300",
  jsearch: "bg-violet-500/15 text-violet-300",
  combined: "bg-indigo-500/15 text-indigo-300",
};

export function JobsWidget() {
  const [jobs, setJobs] = useState<NormalisedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [empty, setEmpty] = useState(false);
  const [source, setSource] = useState<string>("");

  useEffect(() => {
    fetch("/api/jobs/feed")
      .then((r) => r.json())
      .then((d) => {
        const src = d.source ?? "jsearch";
        // Route now returns pre-normalised jobs for combined, raw for jsearch-only
        const normalised = src === "jsearch"
          ? normaliseJobs(d.jobs ?? [], "jsearch")
          : (d.jobs ?? []) as NormalisedJob[];
        setJobs(normalised.slice(0, 6)); // widget preview — see all on /jobs page
        setEmpty(normalised.length === 0);
        setSource(src);
      })
      .catch(() => setEmpty(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BriefcaseIcon className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-white tracking-tight">Jobs for You</h2>
          {source && !loading && !empty && (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${SOURCE_BADGE[source] ?? "bg-zinc-500/15 text-zinc-400"}`}>
              via {source === "reed" ? "Reed.co.uk" : source === "combined" ? "Reed + LinkedIn/Indeed" : "JSearch"}
            </span>
          )}
        </div>
        <Link href="/jobs" className="text-xs text-indigo-400 font-semibold hover:text-indigo-300">
          See all →
        </Link>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2Icon className="w-5 h-5 animate-spin text-white/20" />
        </div>
      )}

      {!loading && empty && (
        <div className="py-12 text-center px-6">
          <p className="text-sm text-zinc-500">Add your API key to see personalised jobs.</p>
          <p className="text-xs text-zinc-600 mt-1">
            Ireland/UK: set REED_API_KEY · Other countries: set RAPIDAPI_KEY
          </p>
        </div>
      )}

      {!loading && !empty && (
        <div className="divide-y divide-white/[0.06]">
          {jobs.map((job) => (
            <a
              key={job.id}
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 px-6 py-4 hover:bg-white/[0.04] transition-colors group"
            >
              {job.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={job.logoUrl} alt={job.company}
                  className="w-9 h-9 rounded-lg object-contain bg-white/5 border border-white/10 shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0 text-sm font-bold text-indigo-300">
                  {job.company.slice(0, 1).toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors truncate">
                  {job.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-xs text-zinc-400">{job.company}</span>
                  {job.location && (
                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <MapPinIcon className="w-3 h-3" />{job.location}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                {job.salaryText && (
                  <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    {job.salaryText}
                  </span>
                )}
                <span className="text-[10px] text-zinc-600">{timeAgo(job.postedAt)}</span>
                <ExternalLinkIcon className="w-3 h-3 text-white/20 group-hover:text-indigo-400 transition-colors" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
