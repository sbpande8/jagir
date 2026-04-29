"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { COUNTRIES, CITIES_BY_COUNTRY, INDUSTRIES, EXPERIENCE_LEVELS } from "@/lib/countries";
import { toast } from "sonner";
import {
  MapPinIcon,
  BriefcaseIcon,
  TrendingUpIcon,
  UploadIcon,
  XIcon,
  Loader2Icon,
  CheckIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";

const TOTAL_STEPS = 3;

const STEP_META = [
  { label: "Location & Role", icon: MapPinIcon },
  { label: "Experience", icon: TrendingUpIcon },
  { label: "Your CV", icon: BriefcaseIcon },
];

// Common job title suggestions grouped loosely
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

export default function OnboardingPage() {
  const { step, data, setStep, updateData } = useOnboardingStore();
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function handleComplete() {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("country", data.country);
      formData.append("countryCode", data.countryCode);
      formData.append("city", data.city);
      formData.append("industry", data.industry);
      formData.append("jobTitles", JSON.stringify(data.jobTitles));
      formData.append("yearsExperience", String(data.yearsExperience ?? 0));
      if (data.cvFile) {
        formData.append("cv", data.cvFile);
      }

      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to save profile");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      <div className="flex items-center gap-0">
        {STEP_META.map((s, i) => {
          const num = i + 1;
          const done = step > num;
          const current = step === num;
          return (
            <div key={num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    done
                      ? "bg-indigo-600 text-white"
                      : current
                      ? "bg-zinc-900 text-white ring-4 ring-zinc-900/10"
                      : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  {done ? <CheckIcon className="w-4 h-4" /> : num}
                </div>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap ${
                    current ? "text-zinc-900" : done ? "text-indigo-600" : "text-zinc-400"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < TOTAL_STEPS - 1 && (
                <div
                  className={`flex-1 h-px mx-3 mb-5 transition-all ${
                    step > num ? "bg-indigo-600" : "bg-zinc-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-[0_1px_3px_rgba(0,0,0,0.06),_0_8px_24px_rgba(0,0,0,0.04)] overflow-hidden">
        {step === 1 && (
          <Step1
            data={data}
            updateData={updateData}
            onNext={() => {
              if (!data.country) {
                toast.error("Please select a country.");
                return;
              }
              if (data.jobTitles.length === 0) {
                toast.error("Add at least one job title.");
                return;
              }
              setStep(2);
            }}
          />
        )}
        {step === 2 && (
          <Step2
            data={data}
            updateData={updateData}
            onBack={() => setStep(1)}
            onNext={() => {
              if (data.yearsExperience === null) {
                toast.error("Please select your experience level.");
                return;
              }
              setStep(3);
            }}
          />
        )}
        {step === 3 && (
          <Step3
            data={data}
            updateData={updateData}
            onBack={() => setStep(2)}
            onComplete={handleComplete}
            saving={saving}
          />
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Step 1 — Location & Role                                        */
/* ─────────────────────────────────────────────────────────────── */
function Step1({
  data,
  updateData,
  onNext,
}: {
  data: ReturnType<typeof useOnboardingStore.getState>["data"];
  updateData: (patch: Partial<typeof data>) => void;
  onNext: () => void;
}) {
  const [titleInput, setTitleInput] = useState("");
  const [customIndustry, setCustomIndustry] = useState("");
  const [showCustomIndustry, setShowCustomIndustry] = useState(false);

  const selectedCountry = COUNTRIES.find((c) => c.code === data.country);

  function addTitle(title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    if (data.jobTitles.includes(trimmed)) return;
    updateData({ jobTitles: [...data.jobTitles, trimmed] });
    setTitleInput("");
  }

  function removeTitle(t: string) {
    updateData({ jobTitles: data.jobTitles.filter((x) => x !== t) });
  }

  function handleIndustrySelect(ind: string) {
    if (ind === "Other") {
      setShowCustomIndustry(true);
      updateData({ industry: "" });
    } else {
      setShowCustomIndustry(false);
      updateData({ industry: ind });
    }
  }

  function applyCustomIndustry() {
    const trimmed = customIndustry.trim();
    if (!trimmed) return;
    updateData({ industry: trimmed });
    toast.success(`Industry set to "${trimmed}"`);
  }

  // Filtered suggestions — exclude already-added titles
  const suggestions = TITLE_SUGGESTIONS.filter(
    (t) => !data.jobTitles.includes(t)
  ).slice(0, 8);

  return (
    <div>
      {/* Section header */}
      <div className="px-8 pt-8 pb-6 border-b border-zinc-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <MapPinIcon className="w-4 h-4 text-indigo-600" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-zinc-900">
            Where are you looking?
          </h2>
        </div>
        <p className="text-sm text-zinc-500 ml-11">
          Tell us where you want to work and what roles you&apos;re targeting.
        </p>
      </div>

      <div className="px-8 py-6 space-y-7">
        {/* Country */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-zinc-600 uppercase tracking-wide">
            Country *
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1 scrollbar-thin">
            {COUNTRIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() =>
                  updateData({ country: c.code, countryCode: c.adzunaCode })
                }
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left ${
                  data.country === c.code
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-zinc-200 hover:border-zinc-300 text-zinc-700 bg-white"
                }`}
              >
                <span className="text-base leading-none">{c.flag}</span>
                <span className="truncate flex-1">{c.name}</span>
                {data.country === c.code && (
                  <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* City */}
        {selectedCountry && (
          <CityPicker
            countryCode={selectedCountry.code}
            value={data.city}
            onChange={(city) => updateData({ city })}
          />
        )}

        {/* Industry */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-zinc-600 uppercase tracking-wide">
            Industry
          </Label>
          <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => handleIndustrySelect(ind)}
                className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left ${
                  data.industry === ind && !showCustomIndustry
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : ind === "Other" && showCustomIndustry
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-zinc-200 hover:border-zinc-300 text-zinc-700"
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCustomIndustry(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCustomIndustry();
                  }
                }}
                className="h-10 border-zinc-300 bg-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-400 flex-1"
              />
              <Button
                type="button"
                onClick={applyCustomIndustry}
                size="sm"
                className="h-10 bg-zinc-900 hover:bg-zinc-800 text-white shrink-0"
              >
                Set
              </Button>
            </div>
          )}
          {showCustomIndustry && data.industry && (
            <p className="text-xs text-indigo-600 font-medium">
              ✓ Industry set to &quot;{data.industry}&quot;
            </p>
          )}
        </div>

        {/* Job titles */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-zinc-600 uppercase tracking-wide">
            Job titles you&apos;re targeting *
          </Label>

          {/* Current tags */}
          {data.jobTitles.length > 0 && (
            <div className="flex flex-wrap gap-2 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
              {data.jobTitles.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => removeTitle(t)}
                    className="hover:opacity-70 transition-opacity"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Quick suggestions */}
          {suggestions.length > 0 && (
            <div>
              <p className="text-[11px] text-zinc-400 font-medium uppercase tracking-wide mb-2 flex items-center gap-1">
                <SparklesIcon className="w-3 h-3" />
                Quick add
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addTitle(s)}
                    className="text-xs font-medium px-2.5 py-1.5 rounded-full border border-zinc-200 text-zinc-600 hover:border-indigo-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom input */}
          <div className="flex gap-2">
            <Input
              placeholder="Type a custom title…"
              value={titleInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitleInput(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTitle(titleInput);
                }
              }}
              className="h-10 border-zinc-300 bg-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-400 flex-1"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addTitle(titleInput)}
              className="h-10 shrink-0 border-zinc-300"
            >
              <PlusIcon className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-zinc-400">
            Press Enter or use quick-add chips above. Add up to 5 titles.
          </p>
        </div>
      </div>

      <div className="px-8 pb-8">
        <Button
          onClick={onNext}
          className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-lg shadow-sm"
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* City Picker                                                     */
/* ─────────────────────────────────────────────────────────────── */
function CityPicker({
  countryCode,
  value,
  onChange,
}: {
  countryCode: string;
  value: string;
  onChange: (city: string) => void;
}) {
  const [customCity, setCustomCity] = useState("");
  const cities = CITIES_BY_COUNTRY[countryCode] ?? [];

  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold text-zinc-600 uppercase tracking-wide">
        City{" "}
        <span className="text-zinc-400 normal-case font-normal">(optional)</span>
      </Label>

      {cities.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onChange(value === city ? "" : city)}
              className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all text-left truncate ${
                value === city
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-zinc-200 hover:border-zinc-300 text-zinc-700 bg-white"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      )}

      {/* Custom city input */}
      <div className="flex gap-2">
        <Input
          placeholder="Or type a city…"
          value={customCity}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && customCity.trim()) {
              e.preventDefault();
              onChange(customCity.trim());
              setCustomCity("");
            }
          }}
          className="h-10 border-zinc-300 bg-white focus-visible:ring-indigo-500 rounded-lg placeholder:text-zinc-400 flex-1 text-sm"
        />
        <Button
          type="button"
          size="sm"
          onClick={() => { if (customCity.trim()) { onChange(customCity.trim()); setCustomCity(""); } }}
          className="h-10 bg-zinc-900 hover:bg-zinc-800 text-white shrink-0"
        >
          Set
        </Button>
      </div>

      {value && !cities.includes(value) && (
        <p className="text-xs text-indigo-600 font-medium">✓ City set to &quot;{value}&quot;</p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Step 2 — Experience                                             */
/* ─────────────────────────────────────────────────────────────── */
function Step2({
  data,
  updateData,
  onBack,
  onNext,
}: {
  data: ReturnType<typeof useOnboardingStore.getState>["data"];
  updateData: (patch: Partial<typeof data>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div>
      <div className="px-8 pt-8 pb-6 border-b border-zinc-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <TrendingUpIcon className="w-4 h-4 text-amber-600" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-zinc-900">
            How much experience?
          </h2>
        </div>
        <p className="text-sm text-zinc-500 ml-11">
          We&apos;ll match you to roles at the right seniority level.
        </p>
      </div>

      <div className="px-8 py-6 space-y-2">
        {EXPERIENCE_LEVELS.map((level) => (
          <button
            key={level.label}
            type="button"
            onClick={() => updateData({ yearsExperience: level.value })}
            className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border text-sm font-semibold transition-all ${
              data.yearsExperience === level.value
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-zinc-200 hover:border-zinc-300 text-zinc-700 bg-white"
            }`}
          >
            <span>{level.label}</span>
            {data.yearsExperience === level.value && (
              <CheckIcon className="w-4 h-4" />
            )}
          </button>
        ))}
      </div>

      <div className="px-8 pb-8 flex gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex-1 h-11 border-zinc-300 text-zinc-600"
        >
          ← Back
        </Button>
        <Button
          onClick={onNext}
          className="flex-1 h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold"
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Step 3 — CV Upload (optional)                                   */
/* ─────────────────────────────────────────────────────────────── */
function Step3({
  data,
  updateData,
  onBack,
  onComplete,
  saving,
}: {
  data: ReturnType<typeof useOnboardingStore.getState>["data"];
  updateData: (patch: Partial<typeof data>) => void;
  onBack: () => void;
  onComplete: () => void;
  saving: boolean;
}) {
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB.");
      return;
    }
    updateData({ cvFile: file });
  }

  return (
    <div>
      <div className="px-8 pt-8 pb-6 border-b border-zinc-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
            <UploadIcon className="w-4 h-4 text-emerald-600" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-zinc-900">
            Upload your CV
          </h2>
        </div>
        <p className="text-sm text-zinc-500 ml-11">
          Optional — powers AI features like fit analysis and tailored CV
          generation.
        </p>
      </div>

      <div className="px-8 py-6">
        {data.cvFile ? (
          <div className="flex items-center gap-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
            <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200 flex items-center justify-center shrink-0 shadow-sm">
              <CheckIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-emerald-900 truncate">
                {data.cvFile.name}
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                {(data.cvFile.size / 1024).toFixed(0)} KB · Ready to upload
              </p>
            </div>
            <button
              type="button"
              onClick={() => updateData({ cvFile: null })}
              className="text-emerald-500 hover:text-emerald-700 transition-colors"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="block cursor-pointer group">
            <div className="border-2 border-dashed border-zinc-200 rounded-xl p-10 text-center group-hover:border-indigo-400 group-hover:bg-indigo-50/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-zinc-100 group-hover:bg-indigo-100 flex items-center justify-center mx-auto mb-4 transition-colors">
                <UploadIcon className="w-5 h-5 text-zinc-400 group-hover:text-indigo-600 transition-colors" />
              </div>
              <p className="text-sm font-semibold text-zinc-700">
                Click to upload your CV
              </p>
              <p className="text-xs text-zinc-400 mt-1.5">
                PDF only &middot; Max 5MB
              </p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        )}

        <p className="text-xs text-zinc-400 text-center mt-4">
          You can upload or update your CV anytime from Settings.
        </p>
      </div>

      <div className="px-8 pb-8 flex gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={saving}
          className="flex-1 h-11 border-zinc-300 text-zinc-600"
        >
          ← Back
        </Button>
        <Button
          onClick={onComplete}
          disabled={saving}
          className="flex-1 h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold"
        >
          {saving && <Loader2Icon className="w-4 h-4 animate-spin mr-2" />}
          {data.cvFile ? "Save & go to dashboard" : "Skip & go to dashboard"}
        </Button>
      </div>
    </div>
  );
}
