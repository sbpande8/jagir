"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { COUNTRIES, CITIES_BY_COUNTRY, INDUSTRIES, EXPERIENCE_LEVELS } from "@/lib/countries";
import { toast } from "sonner";
import {
  UserIcon,
  MapPinIcon,
  BriefcaseIcon,
  TrendingUpIcon,
  UploadIcon,
  CheckIcon,
  XIcon,
  PlusIcon,
  Loader2Icon,
  SparklesIcon,
} from "lucide-react";

const TITLE_SUGGESTIONS = [
  "Software Engineer",
  "Product Manager",
  "Data Analyst",
  "UX Designer",
  "Marketing Manager",
  "Sales Manager",
  "DevOps Engineer",
  "Business Analyst",
  "Full Stack Developer",
  "Project Manager",
  "Data Scientist",
  "Frontend Developer",
  "Backend Developer",
  "HR Manager",
  "Financial Analyst",
];

type ProfileData = {
  first_name: string;
  last_name: string;
  country: string;
  country_code: string;
  city: string;
  industry: string;
  job_titles: string[];
  years_experience: number | null;
  cv_url: string | null;
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<ProfileData>({
    first_name: "",
    last_name: "",
    country: "",
    country_code: "",
    city: "",
    industry: "",
    job_titles: [],
    years_experience: null,
    cv_url: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [customIndustry, setCustomIndustry] = useState("");
  const [showCustomIndustry, setShowCustomIndustry] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("first_name, last_name, country, country_code, city, industry, job_titles, years_experience, cv_url")
        .eq("id", user.id)
        .single();
      if (data) {
        setProfile({
          first_name: data.first_name ?? "",
          last_name: data.last_name ?? "",
          country: data.country ?? "",
          country_code: data.country_code ?? "",
          city: data.city ?? "",
          industry: data.industry ?? "",
          job_titles: (data.job_titles as string[]) ?? [],
          years_experience: data.years_experience ?? null,
          cv_url: data.cv_url ?? null,
        });
        // Check if industry is a preset
        if (data.industry && !INDUSTRIES.includes(data.industry)) {
          setCustomIndustry(data.industry);
          setShowCustomIndustry(true);
        }
      }
      setLoading(false);
    }
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addTitle(title: string) {
    const trimmed = title.trim();
    if (!trimmed || profile.job_titles.includes(trimmed)) return;
    setProfile((p) => ({ ...p, job_titles: [...p.job_titles, trimmed] }));
    setTitleInput("");
  }

  function removeTitle(t: string) {
    setProfile((p) => ({ ...p, job_titles: p.job_titles.filter((x) => x !== t) }));
  }

  function handleIndustrySelect(ind: string) {
    if (ind === "Other") {
      setShowCustomIndustry(true);
      setProfile((p) => ({ ...p, industry: "" }));
    } else {
      setShowCustomIndustry(false);
      setProfile((p) => ({ ...p, industry: ind }));
    }
  }

  function handleCvChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { toast.error("Please upload a PDF file."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("File must be under 5MB."); return; }
    setCvFile(file);
  }

  async function handleSave() {
    if (!profile.country) { toast.error("Please select a country."); return; }
    if (profile.job_titles.length === 0) { toast.error("Add at least one job title."); return; }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("country", profile.country);
      formData.append("countryCode", profile.country_code);
      formData.append("city", profile.city);
      formData.append("industry", profile.industry);
      formData.append("jobTitles", JSON.stringify(profile.job_titles));
      formData.append("yearsExperience", String(profile.years_experience ?? 0));
      formData.append("firstName", profile.first_name);
      formData.append("lastName", profile.last_name);
      if (cvFile) formData.append("cv", cvFile);

      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to save");
      }
      toast.success("Profile updated");
      setCvFile(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const suggestions = TITLE_SUGGESTIONS.filter((t) => !profile.job_titles.includes(t)).slice(0, 8);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2Icon className="w-5 h-5 animate-spin text-white/20" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-white">Settings</h1>
        <p className="text-zinc-400 text-sm mt-1">Update your profile and job search preferences.</p>
      </div>

      {/* Personal info */}
      <Section icon={<UserIcon className="w-4 h-4 text-zinc-500" />} title="Personal info">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name">
            <Input
              value={profile.first_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfile((p) => ({ ...p, first_name: e.target.value }))}
              placeholder="Jane"
              className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500"
            />
          </Field>
          <Field label="Last name">
            <Input
              value={profile.last_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfile((p) => ({ ...p, last_name: e.target.value }))}
              placeholder="Doe"
              className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500"
            />
          </Field>
        </div>
      </Section>

      {/* Location */}
      <Section icon={<MapPinIcon className="w-4 h-4 text-zinc-500" />} title="Location">
        <div className="space-y-4">
          <Field label="Country *">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
              {COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, country: c.code, country_code: c.adzunaCode }))}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left ${
                    profile.country === c.code
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-white/10 hover:border-white/20 text-zinc-300 bg-white/5"
                  }`}
                >
                  <span className="text-base leading-none">{c.flag}</span>
                  <span className="truncate flex-1">{c.name}</span>
                  {profile.country === c.code && <CheckIcon className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </Field>
          <Field label="City (optional)">
            <SettingsCityPicker
              countryCode={profile.country}
              value={profile.city}
              onChange={(city) => setProfile((p) => ({ ...p, city }))}
            />
          </Field>
        </div>
      </Section>

      {/* Role preferences */}
      <Section icon={<BriefcaseIcon className="w-4 h-4 text-zinc-500" />} title="Role preferences">
        <div className="space-y-5">
          <Field label="Industry">
            <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {INDUSTRIES.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => handleIndustrySelect(ind)}
                  className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left ${
                    profile.industry === ind && !showCustomIndustry
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : ind === "Other" && showCustomIndustry
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-white/10 hover:border-white/20 text-zinc-300 bg-white/5"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
            {showCustomIndustry && (
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g. Fintech, Biotech, EdTech…"
                  value={customIndustry}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomIndustry(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (customIndustry.trim()) setProfile((p) => ({ ...p, industry: customIndustry.trim() })); }}}
                  className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 flex-1"
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-10 bg-indigo-600 hover:bg-indigo-500 text-white shrink-0"
                  onClick={() => { if (customIndustry.trim()) setProfile((p) => ({ ...p, industry: customIndustry.trim() })); }}
                >
                  Set
                </Button>
              </div>
            )}
            {showCustomIndustry && profile.industry && (
              <p className="text-xs text-indigo-400 font-medium mt-1">✓ Industry: &quot;{profile.industry}&quot;</p>
            )}
          </Field>

          <Field label="Job titles *">
            {profile.job_titles.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 bg-indigo-500/10 rounded-lg border border-indigo-500/20 mb-3">
                {profile.job_titles.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    {t}
                    <button type="button" onClick={() => removeTitle(t)} className="hover:opacity-70">
                      <XIcon className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {suggestions.length > 0 && (
              <div className="mb-3">
                <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wide mb-2 flex items-center gap-1">
                  <SparklesIcon className="w-3 h-3" /> Quick add
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => addTitle(s)} className="text-xs font-medium px-2.5 py-1.5 rounded-full border border-white/10 text-zinc-400 hover:border-indigo-500/50 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Type a custom title…"
                value={titleInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitleInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTitle(titleInput); }}}
                className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 flex-1"
              />
              <Button type="button" variant="outline" onClick={() => addTitle(titleInput)} className="h-10 shrink-0 border-white/10 text-zinc-400 hover:text-white hover:bg-white/5">
                <PlusIcon className="w-4 h-4" />
              </Button>
            </div>
          </Field>
        </div>
      </Section>

      {/* Experience */}
      <Section icon={<TrendingUpIcon className="w-4 h-4 text-zinc-500" />} title="Experience level">
        <div className="space-y-2">
          {EXPERIENCE_LEVELS.map((level) => (
            <button
              key={level.label}
              type="button"
              onClick={() => setProfile((p) => ({ ...p, years_experience: level.value }))}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                profile.years_experience === level.value
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-white/10 hover:border-white/20 text-zinc-300 bg-white/5"
              }`}
            >
              <span>{level.label}</span>
              {profile.years_experience === level.value && <CheckIcon className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </Section>

      {/* CV */}
      <Section icon={<UploadIcon className="w-4 h-4 text-zinc-500" />} title="CV / Resume">
        {cvFile ? (
          <div className="flex items-center gap-4 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
            <CheckIcon className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-emerald-300 truncate">{cvFile.name}</p>
              <p className="text-xs text-emerald-500">{(cvFile.size / 1024).toFixed(0)} KB · Ready to upload</p>
            </div>
            <button type="button" onClick={() => setCvFile(null)} className="text-emerald-500 hover:text-emerald-300">
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="block cursor-pointer group">
            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center group-hover:border-indigo-500/40 group-hover:bg-indigo-500/5 transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-indigo-500/20 flex items-center justify-center mx-auto mb-3 transition-colors">
                <UploadIcon className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 transition-colors" />
              </div>
              <p className="text-sm font-semibold text-zinc-300">
                {profile.cv_url ? "Replace your CV" : "Upload your CV"}
              </p>
              <p className="text-xs text-zinc-500 mt-1">PDF only · Max 5MB</p>
            </div>
            <input type="file" accept="application/pdf" className="hidden" onChange={handleCvChange} />
          </label>
        )}
        {profile.cv_url && !cvFile && (
          <p className="text-xs text-zinc-500 mt-2 text-center">A CV is already on file. Upload a new one to replace it.</p>
        )}
      </Section>

      {/* Save */}
      <div className="pt-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="h-11 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-indigo-600/20"
        >
          {saving && <Loader2Icon className="w-4 h-4 animate-spin mr-2" />}
          Save changes
        </Button>
      </div>
    </div>
  );
}

function SettingsCityPicker({ countryCode, value, onChange }: { countryCode: string; value: string; onChange: (city: string) => void }) {
  const [customCity, setCustomCity] = useState("");
  const cities = CITIES_BY_COUNTRY[countryCode] ?? [];
  return (
    <div className="space-y-2">
      {cities.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
          {cities.map((city) => (
            <button key={city} type="button" onClick={() => onChange(value === city ? "" : city)}
              className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all text-left truncate ${value === city ? "border-indigo-600 bg-indigo-600 text-white" : "border-white/10 hover:border-white/20 text-zinc-300 bg-white/5"}`}>
              {city}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input placeholder="Or type a city…" value={customCity}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomCity(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && customCity.trim()) { e.preventDefault(); onChange(customCity.trim()); setCustomCity(""); }}}
          className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-500 flex-1 text-sm" />
        <Button type="button" size="sm" onClick={() => { if (customCity.trim()) { onChange(customCity.trim()); setCustomCity(""); }}}
          className="h-10 bg-indigo-600 hover:bg-indigo-500 text-white shrink-0">Set</Button>
      </div>
      {value && !cities.includes(value) && (
        <p className="text-xs text-indigo-400 font-medium">✓ City: &quot;{value}&quot;</p>
      )}
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.07] flex items-center gap-2">
        {icon}
        <h2 className="text-sm font-bold text-white tracking-tight">{title}</h2>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">{label}</Label>
      {children}
    </div>
  );
}
