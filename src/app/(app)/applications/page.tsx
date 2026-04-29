"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import {
  ClipboardListIcon,
  PlusIcon,
  Loader2Icon,
  Trash2Icon,
  ExternalLinkIcon,
  ChevronDownIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { ApplicationRow, ApplicationStatus } from "@/types/database";
import { STATUS_CONFIG } from "@/types";

const ALL_STATUSES: ApplicationStatus[] = [
  "applied",
  "recruiter_screen",
  "interview_loop",
  "offer",
  "rejection",
];

const STATUS_ORDER: ApplicationStatus[] = [
  "applied",
  "recruiter_screen",
  "interview_loop",
  "offer",
  "rejection",
];

export default function ApplicationsPage() {
  const [apps, setApps] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"all" | ApplicationStatus>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchApps = useCallback(async () => {
    const res = await fetch("/api/applications");
    const d = await res.json();
    setApps(d.applications ?? []);
  }, []);

  useEffect(() => {
    fetchApps().finally(() => setLoading(false));
  }, [fetchApps]);

  const visible =
    tab === "all" ? apps : apps.filter((a) => a.status === tab);

  async function updateStatus(id: string, status: ApplicationStatus) {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setApps((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } else {
      toast.error("Failed to update status");
    }
  }

  async function deleteApp(id: string) {
    setDeleting(id);
    const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
    if (res.ok) {
      setApps((prev) => prev.filter((a) => a.id !== id));
      toast.success("Application removed");
    } else {
      toast.error("Failed to delete");
    }
    setDeleting(null);
  }

  const tabCounts = ALL_STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = apps.filter((a) => a.status === s).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Applications</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {apps.length} application{apps.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <Button
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white h-9 text-sm font-semibold rounded-lg"
        >
          <PlusIcon className="w-4 h-4 mr-1.5" />
          Add application
        </Button>
      </div>

      {/* Add modal */}
      {showAdd && (
        <AddApplicationModal
          onClose={() => setShowAdd(false)}
          onAdded={(app) => {
            setApps((prev) => [app, ...prev]);
            setShowAdd(false);
          }}
        />
      )}

      {/* Status tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {(["all", ...STATUS_ORDER] as const).map((s) => {
          const count = s === "all" ? apps.length : tabCounts[s] ?? 0;
          const cfg = s !== "all" ? STATUS_CONFIG[s] : null;
          return (
            <button
              key={s}
              onClick={() => setTab(s)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                tab === s
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "border-white/10 text-zinc-500 hover:border-white/20 hover:text-zinc-300"
              }`}
            >
              {s === "all" ? "All" : cfg?.label}
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  tab === s ? "bg-white/20" : "bg-white/5"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2Icon className="w-5 h-5 animate-spin text-white/20" />
        </div>
      )}

      {/* Empty state */}
      {!loading && visible.length === 0 && (
        <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] p-12 text-center shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)]">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <ClipboardListIcon className="w-7 h-7 text-white/20" />
          </div>
          <h3 className="font-bold text-white mb-2">
            {tab === "all" ? "No applications yet" : `No ${STATUS_CONFIG[tab]?.label ?? tab} applications`}
          </h3>
          <p className="text-sm text-zinc-400 max-w-xs mx-auto mb-4">
            {tab === "all"
              ? "Add your first application to start tracking your job search."
              : "Applications in this stage will appear here."}
          </p>
          {tab === "all" && (
            <Button
              onClick={() => setShowAdd(true)}
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
              Add application
            </Button>
          )}
        </div>
      )}

      {/* Application cards */}
      {!loading && visible.length > 0 && (
        <div className="space-y-2">
          {visible.map((app) => (
            <ApplicationCard
              key={app.id}
              app={app}
              onStatusChange={updateStatus}
              onDelete={deleteApp}
              deleting={deleting === app.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Application Card                                                */
/* ─────────────────────────────────────────────────────────────── */
function ApplicationCard({
  app,
  onStatusChange,
  onDelete,
  deleting,
}: {
  app: ApplicationRow;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const cfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.applied;

  return (
    <div className="bg-[#16161F] rounded-xl border border-white/[0.07] px-5 py-4 hover:border-white/15 transition-colors">
      <div className="flex items-center gap-4">
        {/* Company initial */}
        <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0 text-sm font-bold text-indigo-300">
          {app.company_name.slice(0, 1).toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-white truncate">{app.job_title}</p>
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/20 hover:text-indigo-400 transition-colors shrink-0"
              >
                <ExternalLinkIcon className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-xs text-zinc-400">{app.company_name}</span>
            {app.job_location && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-xs text-zinc-500">{app.job_location}</span>
              </>
            )}
            {app.salary_shown && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-xs text-emerald-400 font-medium">{app.salary_shown}</span>
              </>
            )}
          </div>
        </div>

        {/* Status dropdown */}
        <div className="relative group shrink-0">
          <button
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${cfg.bg} ${cfg.color} border-current/20`}
          >
            {cfg.label}
            <ChevronDownIcon className="w-3 h-3 opacity-50" />
          </button>
          <div className="absolute right-0 top-full mt-1 w-44 bg-[#16161F] border border-white/[0.07] rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] z-10 py-1 hidden group-focus-within:block group-hover:block">
            {STATUS_ORDER.map((s) => (
              <button
                key={s}
                onClick={() => onStatusChange(app.id, s)}
                className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-white/[0.04] transition-colors flex items-center gap-2 ${
                  app.status === s ? "text-indigo-400" : "text-zinc-400"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${STATUS_CONFIG[s].bg} border`} />
                {STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <span className="text-xs text-zinc-500 shrink-0 hidden sm:block">
          {new Date(app.applied_date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
          })}
        </span>

        {/* Delete */}
        <button
          onClick={() => onDelete(app.id)}
          disabled={deleting}
          className="text-white/20 hover:text-red-400 transition-colors shrink-0"
          title="Remove"
        >
          {deleting ? (
            <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2Icon className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Notes */}
      {app.notes && (
        <p className="text-xs text-zinc-500 mt-2 ml-[52px] leading-relaxed">
          {app.notes}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Add Application Modal                                           */
/* ─────────────────────────────────────────────────────────────── */
function AddApplicationModal({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (app: ApplicationRow) => void;
}) {
  const [form, setForm] = useState({
    job_title: "",
    company_name: "",
    job_url: "",
    job_location: "",
    salary_shown: "",
    status: "applied" as ApplicationStatus,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.job_title || !form.company_name) {
      toast.error("Job title and company are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const d = await res.json();
      toast.success("Application added");
      onAdded(d.application);
    } catch {
      toast.error("Failed to add application");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#16161F] rounded-2xl shadow-[0_8px_64px_rgba(0,0,0,0.6)] border border-white/[0.07] w-full max-w-md">
        <div className="px-6 py-5 border-b border-white/[0.07]">
          <h2 className="text-base font-bold text-white">Add application</h2>
          <p className="text-xs text-zinc-500 mt-0.5">Track a new job application</p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Job title *
              </Label>
              <Input
                placeholder="Software Engineer"
                value={form.job_title}
                onChange={set("job_title")}
                required
                className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Company *
              </Label>
              <Input
                placeholder="Acme Corp"
                value={form.company_name}
                onChange={set("company_name")}
                required
                className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Location
              </Label>
              <Input
                placeholder="Dublin, Ireland"
                value={form.job_location}
                onChange={set("job_location")}
                className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Salary
              </Label>
              <Input
                placeholder="£60k–£80k"
                value={form.salary_shown}
                onChange={set("salary_shown")}
                className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
              Job URL
            </Label>
            <Input
              type="url"
              placeholder="https://..."
              value={form.job_url}
              onChange={set("job_url")}
              className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
              Status
            </Label>
            <select
              value={form.status}
              onChange={set("status")}
              className="w-full h-10 rounded-lg border border-white/10 bg-white/5 text-sm text-white px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
              Notes
            </Label>
            <textarea
              placeholder="Any notes about this role…"
              value={form.notes}
              onChange={set("notes")}
              rows={2}
              className="w-full rounded-lg border border-white/10 bg-white/5 text-sm text-white px-3 py-2 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 h-10 border-white/10 text-zinc-400 hover:text-white hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="flex-1 h-10 bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              {saving && <Loader2Icon className="w-4 h-4 animate-spin mr-2" />}
              Add application
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
