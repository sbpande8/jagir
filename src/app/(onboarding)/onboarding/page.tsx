"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { COUNTRIES, INDUSTRIES, EXPERIENCE_LEVELS } from "@/lib/countries";
import { toast } from "sonner";
import {
  MapPinIcon,
  BriefcaseIcon,
  TrendingUpIcon,
  UploadIcon,
  XIcon,
  PlusIcon,
  Loader2Icon,
  CheckIcon,
} from "lucide-react";

const TOTAL_STEPS = 3;

export default function OnboardingPage() {
  const { step, data, setStep, updateData } = useOnboardingStore();
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const progress = (step / TOTAL_STEPS) * 100;

  async function handleComplete() {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("country", data.country);
      formData.append("countryCode", data.countryCode);
      formData.append("city", data.city);
      formData.append("industry", data.industry);
      formData.append("jobTitles", JSON.stringify(data.jobTitles));
      formData.append(
        "yearsExperience",
        String(data.yearsExperience ?? 0)
      );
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
    <div className="space-y-6">
      {/* Progress header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Step {step} of {TOTAL_STEPS}
          </span>
          <span className="text-slate-400">
            {step === 1 && "Location & Role"}
            {step === 2 && "Experience"}
            {step === 3 && "Your CV"}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Step content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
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

  function addTitle() {
    const trimmed = titleInput.trim();
    if (!trimmed) return;
    if (data.jobTitles.includes(trimmed)) return;
    updateData({ jobTitles: [...data.jobTitles, trimmed] });
    setTitleInput("");
  }

  function removeTitle(t: string) {
    updateData({ jobTitles: data.jobTitles.filter((x) => x !== t) });
  }

  const selectedCountry = COUNTRIES.find((c) => c.code === data.country);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <MapPinIcon className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">
            Where are you looking?
          </h2>
        </div>
        <p className="text-sm text-slate-500">
          We&apos;ll use this to find jobs near you.
        </p>
      </div>

      <div className="space-y-4">
        {/* Country */}
        <div className="space-y-1.5">
          <Label>Country *</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {COUNTRIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() =>
                  updateData({ country: c.code, countryCode: c.adzunaCode })
                }
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all text-left ${
                  data.country === c.code
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 hover:border-slate-300 text-slate-700"
                }`}
              >
                <span>{c.flag}</span>
                <span className="truncate">{c.name}</span>
                {data.country === c.code && (
                  <CheckIcon className="w-3.5 h-3.5 ml-auto shrink-0 text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* City */}
        {selectedCountry && (
          <div className="space-y-1.5">
            <Label htmlFor="city">City (optional)</Label>
            <Input
              id="city"
              placeholder={`e.g. Dublin, London, New York…`}
              value={data.city}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateData({ city: e.target.value })
              }
              className="focus-visible:ring-indigo-500"
            />
          </div>
        )}

        {/* Industry */}
        <div className="space-y-1.5">
          <Label>Industry</Label>
          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => updateData({ industry: ind })}
                className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all text-left ${
                  data.industry === ind
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 hover:border-slate-300 text-slate-700"
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Job titles */}
        <div className="space-y-1.5">
          <Label>Job titles you&apos;re targeting *</Label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. Software Engineer"
              value={titleInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitleInput(e.target.value)
              }
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTitle())}
              className="focus-visible:ring-indigo-500"
            />
            <Button
              type="button"
              variant="outline"
              onClick={addTitle}
              className="shrink-0"
            >
              <PlusIcon className="w-4 h-4" />
            </Button>
          </div>
          {data.jobTitles.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {data.jobTitles.map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  className="bg-indigo-50 text-indigo-700 pr-1.5 flex items-center gap-1"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => removeTitle(t)}
                    className="ml-1 hover:text-indigo-900"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={onNext}
        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-5"
      >
        Continue →
      </Button>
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
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <TrendingUpIcon className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">
            How much experience do you have?
          </h2>
        </div>
        <p className="text-sm text-slate-500">
          This helps us match you to the right seniority levels.
        </p>
      </div>

      <div className="space-y-2">
        {EXPERIENCE_LEVELS.map((level) => (
          <button
            key={level.label}
            type="button"
            onClick={() => updateData({ yearsExperience: level.value })}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-sm font-medium transition-all ${
              data.yearsExperience === level.value
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-slate-200 hover:border-slate-300 text-slate-700"
            }`}
          >
            <span>{level.label}</span>
            {data.yearsExperience === level.value && (
              <CheckIcon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex-1 py-5 text-slate-600"
        >
          ← Back
        </Button>
        <Button
          onClick={onNext}
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-5"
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
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BriefcaseIcon className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">
            Upload your CV
          </h2>
        </div>
        <p className="text-sm text-slate-500">
          Optional — we&apos;ll use it to power AI features like fit analysis and
          tailored CV generation.
        </p>
      </div>

      {data.cvFile ? (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-800 truncate">
              {data.cvFile.name}
            </p>
            <p className="text-xs text-emerald-600">
              {(data.cvFile.size / 1024).toFixed(0)} KB
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateData({ cvFile: null })}
            className="text-emerald-600 hover:text-emerald-800"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label className="block cursor-pointer">
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/50 transition-all">
            <UploadIcon className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Click to upload your CV
            </p>
            <p className="text-xs text-slate-400 mt-1">PDF only · Max 5MB</p>
          </div>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      )}

      <p className="text-xs text-slate-400 text-center">
        You can always upload or update your CV later from your profile.
      </p>

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={saving}
          className="flex-1 py-5 text-slate-600"
        >
          ← Back
        </Button>
        <Button
          onClick={onComplete}
          disabled={saving}
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-5"
        >
          {saving ? (
            <Loader2Icon className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          {data.cvFile ? "Save & go to dashboard" : "Skip & go to dashboard"}
        </Button>
      </div>
    </div>
  );
}
