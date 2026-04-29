"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  MapPinIcon,
  ExternalLinkIcon,
  Loader2Icon,
  ArrowLeftIcon,
  SparklesIcon,
  ClipboardIcon,
  CheckIcon,
  UploadIcon,
  BriefcaseIcon,
} from "lucide-react";
import type { NormalisedJob } from "@/lib/jobs";
import { toast } from "sonner";

// ── Types ──────────────────────────────────────────────────────────────────

interface FitAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  experience_fit: string;
  skills_fit: string;
  technical_fit: string;
  recommendation: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

function scoreColor(score: number): { ring: string; text: string; bg: string; stroke: string } {
  if (score >= 70) return { ring: "ring-emerald-500/30", text: "text-emerald-400", bg: "bg-emerald-500/10", stroke: "#10b981" };
  if (score >= 50) return { ring: "ring-amber-500/30", text: "text-amber-400", bg: "bg-amber-500/10", stroke: "#f59e0b" };
  return { ring: "ring-red-500/30", text: "text-red-400", bg: "bg-red-500/10", stroke: "#ef4444" };
}

// ── Score Circle SVG ───────────────────────────────────────────────────────

function ScoreCircle({ score }: { score: number }) {
  const colors = scoreColor(score);
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative w-28 h-28 rounded-full ring-4 ${colors.ring} ${colors.bg} flex items-center justify-center`}>
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle
            cx="50" cy="50" r={r}
            fill="none"
            stroke={colors.stroke}
            strokeWidth="8"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.6s ease" }}
          />
        </svg>
        <span className={`relative text-2xl font-black ${colors.text}`}>{score}</span>
      </div>
      <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Fit Score</span>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [job, setJob] = useState<NormalisedJob | null>(null);
  const [jobLoading, setJobLoading] = useState(true);

  const [hasCV, setHasCV] = useState<boolean | null>(null);
  const [analysis, setAnalysis] = useState<FitAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [tailoredCV, setTailoredCV] = useState<string | null>(null);
  const [tailorLoading, setTailorLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Load job from sessionStorage ────────────────────────────────────────

  useEffect(() => {
    if (!id) return;
    try {
      const stored = sessionStorage.getItem("job_" + id);
      if (stored) {
        setJob(JSON.parse(stored) as NormalisedJob);
      }
    } catch {
      // ignore parse errors
    }
    setJobLoading(false);
  }, [id]);

  // ── Check if user has a CV ───────────────────────────────────────────────

  useEffect(() => {
    fetch("/api/profile/me")
      .then((r) => r.json())
      .then((d) => setHasCV(Boolean(d.has_cv)))
      .catch(() => setHasCV(false));
  }, []);

  // ── Run analysis ─────────────────────────────────────────────────────────

  const runAnalysis = useCallback(async (j: NormalisedJob) => {
    setAnalysisLoading(true);
    setAnalysisError(null);
    try {
      const res = await fetch("/api/jobs/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: j.title,
          company: j.company,
          description: j.description,
          location: j.location,
        }),
      });
      const data = await res.json();
      if (data.error === "no_cv") {
        setHasCV(false);
        return;
      }
      if (data.error) {
        setAnalysisError("Failed to analyse fit. Please try again.");
        return;
      }
      setAnalysis(data as FitAnalysis);
    } catch {
      setAnalysisError("Network error. Please try again.");
    } finally {
      setAnalysisLoading(false);
    }
  }, []);

  // Auto-run analysis when job + CV status are both known
  useEffect(() => {
    if (job && hasCV === true && !analysis && !analysisLoading) {
      runAnalysis(job);
    }
  }, [job, hasCV, analysis, analysisLoading, runAnalysis]);

  // ── CV Upload ─────────────────────────────────────────────────────────────

  const handleCVUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      const res = await fetch("/api/onboarding/cv-extract", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error ?? "Upload failed.");
        return;
      }
      toast.success("CV uploaded! Analysing fit…");
      setHasCV(true);
      if (job) {
        await runAnalysis(job);
      }
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // ── Tailor CV ─────────────────────────────────────────────────────────────

  const handleTailor = async () => {
    if (!job) return;
    setTailorLoading(true);
    setTailoredCV(null);
    try {
      const res = await fetch("/api/jobs/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: job.title,
          company: job.company,
          description: job.description,
        }),
      });
      const data = await res.json();
      if (data.error === "no_cv") {
        toast.error("Upload your CV first to tailor it.");
        return;
      }
      if (data.error) {
        toast.error("Failed to generate tailored CV.");
        return;
      }
      setTailoredCV(data.tailored_cv);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setTailorLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!tailoredCV) return;
    await navigator.clipboard.writeText(tailoredCV);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Loading state ─────────────────────────────────────────────────────────

  if (jobLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2Icon className="w-6 h-6 animate-spin text-white/20" />
      </div>
    );
  }

  // ── Not found ─────────────────────────────────────────────────────────────

  if (!job) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="text-zinc-400 hover:text-white -ml-1">
          <ArrowLeftIcon className="w-4 h-4 mr-1.5" /> Back to jobs
        </Button>
        <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] p-12 text-center shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)]">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <BriefcaseIcon className="w-7 h-7 text-white/20" />
          </div>
          <h3 className="font-bold text-white mb-2">Job not found</h3>
          <p className="text-sm text-zinc-400 mb-6">This job listing could not be loaded. Return to the jobs list and click again.</p>
          <Button onClick={() => router.push("/jobs")} className="bg-indigo-600 hover:bg-indigo-500 text-white">
            View all jobs
          </Button>
        </div>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Back nav */}
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="text-zinc-400 hover:text-white -ml-1">
        <ArrowLeftIcon className="w-4 h-4 mr-1.5" /> Back to jobs
      </Button>

      {/* ── Job Card ─────────────────────────────────────────────────────── */}
      <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] p-6 shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="flex items-start gap-4">
          {job.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={job.logoUrl}
              alt={job.company}
              className="w-12 h-12 rounded-xl object-contain bg-white/5 border border-white/10 shrink-0"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0 text-lg font-bold text-indigo-300">
              {job.company.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h1 className="text-xl font-black text-white leading-snug">{job.title}</h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-sm text-zinc-300 font-semibold">{job.company}</span>
                  {job.location && (
                    <span className="flex items-center gap-1 text-sm text-zinc-400">
                      <MapPinIcon className="w-3.5 h-3.5" />{job.location}
                    </span>
                  )}
                  {job.postedAt && (
                    <span className="text-xs text-zinc-500">{timeAgo(job.postedAt)}</span>
                  )}
                </div>
              </div>
              {job.salaryText && (
                <span className="text-sm font-bold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full shrink-0">
                  {job.salaryText}
                </span>
              )}
            </div>

            {job.description && (
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">{job.description}</p>
            )}

            <div className="mt-4">
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Apply Now <ExternalLinkIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── CV Fit Analysis ───────────────────────────────────────────────── */}
      <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="flex items-center gap-2.5 px-6 py-4 border-b border-white/[0.07]">
          <SparklesIcon className="w-4 h-4 text-indigo-400 shrink-0" />
          <h2 className="font-bold text-white text-base">CV Fit Analysis</h2>
        </div>

        <div className="p-6">
          {/* Loading state */}
          {(analysisLoading || hasCV === null) && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-500">
              <Loader2Icon className="w-7 h-7 animate-spin text-indigo-400" />
              <p className="text-sm">Analysing your fit for this role…</p>
            </div>
          )}

          {/* No CV state */}
          {!analysisLoading && hasCV === false && (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 flex items-center justify-center mx-auto mb-4">
                <UploadIcon className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="font-bold text-white mb-1">Upload your CV to get an AI fit analysis</h3>
              <p className="text-sm text-zinc-400 mb-5 max-w-sm mx-auto">
                We&apos;ll compare your experience against this role and give you an honest fit score.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCVUpload(f);
                }}
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-semibold"
              >
                {uploading ? (
                  <><Loader2Icon className="w-4 h-4 animate-spin mr-2" />Uploading…</>
                ) : (
                  <><UploadIcon className="w-4 h-4 mr-2" />Upload & Analyse</>
                )}
              </Button>
            </div>
          )}

          {/* Error state */}
          {!analysisLoading && analysisError && hasCV === true && (
            <div className="text-center py-8">
              <p className="text-sm text-red-400 mb-4">{analysisError}</p>
              <Button variant="outline" size="sm" onClick={() => job && runAnalysis(job)} className="border-white/10 text-zinc-400 hover:text-white">
                Retry Analysis
              </Button>
            </div>
          )}

          {/* Analysis loaded */}
          {!analysisLoading && analysis && (
            <div className="space-y-6">
              {/* Score + summary row */}
              <div className="flex items-start gap-6 flex-wrap">
                <ScoreCircle score={analysis.score} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-400 leading-relaxed">{analysis.summary}</p>
                  {analysis.recommendation && (
                    <div className="mt-3 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                      <p className="text-xs font-semibold text-indigo-400 mb-0.5 uppercase tracking-wide">Recommendation</p>
                      <p className="text-sm text-indigo-300">{analysis.recommendation}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Strengths & Gaps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Strengths */}
                {analysis.strengths?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Strengths</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.strengths.map((s, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gaps */}
                {analysis.gaps?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Gaps to Address</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.gaps.map((g, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/20 font-medium">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Fit breakdown rows */}
              <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] overflow-hidden">
                {[
                  { label: "Experience", value: analysis.experience_fit },
                  { label: "Skills", value: analysis.skills_fit },
                  { label: "Technical", value: analysis.technical_fit },
                ].map(({ label, value }) => (
                  value ? (
                    <div key={label} className="flex gap-3 px-4 py-3 bg-white/[0.02]">
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wide w-20 shrink-0 pt-0.5">{label}</span>
                      <span className="text-sm text-zinc-300">{value}</span>
                    </div>
                  ) : null
                ))}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => job && runAnalysis(job)}
                className="text-zinc-500 hover:text-zinc-300 text-xs"
              >
                Re-run analysis
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ── Tailor My CV ──────────────────────────────────────────────────── */}
      {hasCV && (
        <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
          <div className="flex items-center gap-2.5 px-6 py-4 border-b border-white/[0.07]">
            <ClipboardIcon className="w-4 h-4 text-indigo-400 shrink-0" />
            <h2 className="font-bold text-white text-base">Tailor My CV</h2>
          </div>

          <div className="p-6">
            {!tailoredCV && !tailorLoading && (
              <div className="text-center py-4">
                <p className="text-sm text-zinc-400 mb-4 max-w-sm mx-auto">
                  Generate a version of your CV rewritten to match the keywords and requirements of this specific role.
                </p>
                <Button
                  onClick={handleTailor}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-semibold"
                >
                  <SparklesIcon className="w-4 h-4 mr-2" />
                  Generate Tailored CV
                </Button>
              </div>
            )}

            {tailorLoading && (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-500">
                <Loader2Icon className="w-7 h-7 animate-spin text-indigo-400" />
                <p className="text-sm">Tailoring your CV for this role…</p>
              </div>
            )}

            {tailoredCV && !tailorLoading && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-zinc-400">Your CV has been rewritten for this role.</p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      className="h-7 text-xs border-white/10 text-zinc-400 hover:text-white hover:bg-white/5"
                    >
                      {copied ? (
                        <><CheckIcon className="w-3 h-3 mr-1.5 text-emerald-400" />Copied</>
                      ) : (
                        <><ClipboardIcon className="w-3 h-3 mr-1.5" />Copy</>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleTailor}
                      className="h-7 text-xs text-zinc-500 hover:text-zinc-300"
                    >
                      Regenerate
                    </Button>
                  </div>
                </div>
                <pre className="text-xs text-zinc-300 bg-black/40 border border-white/10 rounded-xl p-4 whitespace-pre-wrap leading-relaxed font-mono max-h-[480px] overflow-y-auto">
                  {tailoredCV}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
