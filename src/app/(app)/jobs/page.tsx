"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MapPinIcon, ExternalLinkIcon, Loader2Icon, SearchIcon, BriefcaseIcon, CheckIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { normaliseJobs, type NormalisedJob } from "@/lib/jobs";
import { toast } from "sonner";

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<NormalisedJob[]>([]);
  const [filtered, setFiltered] = useState<NormalisedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [source, setSource] = useState<string>("");

  useEffect(() => {
    fetch("/api/jobs/feed")
      .then((r) => r.json())
      .then((d) => {
        const src = d.source ?? "jsearch";
        const normalised = src === "jsearch"
          ? normaliseJobs(d.jobs ?? [], "jsearch")
          : (d.jobs ?? []) as import("@/lib/jobs").NormalisedJob[];
        setJobs(normalised);
        setFiltered(normalised);
        setSource(src);
      })
      .catch(() => [])
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(jobs); return; }
    const q = search.toLowerCase();
    setFiltered(jobs.filter((j) =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.location.toLowerCase().includes(q)
    ));
  }, [search, jobs]);

  const markApplied = useCallback(async (job: NormalisedJob) => {
    setApplying(job.id);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: job.id,
          job_title: job.title,
          company_name: job.company,
          job_url: job.applyUrl,
          job_location: job.location,
          salary_shown: job.salaryText,
          status: "applied",
        }),
      });
      if (!res.ok) throw new Error();
      setApplied((s) => new Set(s).add(job.id));
      toast.success(`Marked "${job.title}" as applied`);
    } catch {
      toast.error("Failed to record application");
    } finally {
      setApplying(null);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Find Jobs</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {source === "combined" ? "Listings from Reed.co.uk, LinkedIn, Indeed & more" : source === "reed" ? "Listings from Reed.co.uk — Ireland & UK" : "Listings from LinkedIn, Indeed, Glassdoor and more"}
          </p>
        </div>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <Input
          placeholder="Search by title, company or location…"
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-indigo-500 rounded-lg"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-24">
          <Loader2Icon className="w-6 h-6 animate-spin text-white/20" />
        </div>
      )}

      {!loading && jobs.length === 0 && (
        <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] p-12 text-center shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)]">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <BriefcaseIcon className="w-7 h-7 text-white/20" />
          </div>
          <h3 className="font-bold text-white mb-2">No jobs loaded</h3>
          <p className="text-sm text-zinc-400 max-w-sm mx-auto">
            For <strong>Ireland / UK</strong>: add <code className="text-xs bg-white/10 px-1 rounded">REED_API_KEY</code> to .env.local<br />
            For other countries: add <code className="text-xs bg-white/10 px-1 rounded">RAPIDAPI_KEY</code>
          </p>
        </div>
      )}

      {!loading && jobs.length > 0 && filtered.length === 0 && (
        <p className="text-sm text-zinc-400 text-center py-12">No jobs match &ldquo;{search}&rdquo;</p>
      )}

      {!loading && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((job) => {
            const isApplying = applying === job.id;
            const isApplied = applied.has(job.id);
            return (
              <div
                key={job.id}
                className="bg-[#16161F] rounded-xl border border-white/[0.07] p-5 hover:border-white/15 transition-all cursor-pointer"
                onClick={() => {
                  sessionStorage.setItem("job_" + job.id, JSON.stringify(job));
                  router.push("/jobs/" + job.id);
                }}
              >
                <div className="flex items-start gap-4">
                  {job.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={job.logoUrl} alt={job.company}
                      className="w-10 h-10 rounded-xl object-contain bg-white/5 border border-white/10 shrink-0"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0 text-sm font-bold text-indigo-300">
                      {job.company.slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white leading-snug">{job.title}</h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-zinc-400 font-medium">{job.company}</span>
                          {job.location && (
                            <span className="flex items-center gap-1 text-xs text-zinc-500">
                              <MapPinIcon className="w-3 h-3" />{job.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {job.salaryText && (
                          <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                            {job.salaryText}
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-600">{timeAgo(job.postedAt)}</span>
                      </div>
                    </div>

                    {job.description && (
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">{job.description}</p>
                    )}

                    <div className="flex items-center gap-2 mt-3">
                      <a href={job.applyUrl} target="_blank" rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors">
                        Apply <ExternalLinkIcon className="w-3 h-3" />
                      </a>
                      <Button variant="outline" size="sm"
                        onClick={(e) => { e.stopPropagation(); !isApplied && markApplied(job); }}
                        disabled={isApplying || isApplied}
                        className={`h-7 text-xs ${isApplied ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "border-white/10 text-zinc-400 hover:text-white"}`}>
                        {isApplying ? <Loader2Icon className="w-3 h-3 animate-spin" /> : (
                          <><CheckIcon className="w-3 h-3 mr-1" />{isApplied ? "Applied" : "Mark applied"}</>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
