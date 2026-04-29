import { createClient } from "@/lib/supabase/server";
import { COUNTRIES } from "@/lib/countries";
import { ArrowRightIcon, SettingsIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QuoteWidget } from "@/components/dashboard/QuoteWidget";
import { JobsWidget } from "@/components/dashboard/JobsWidget";
import { NewsWidget } from "@/components/dashboard/NewsWidget";
import { StatsWidget } from "@/components/dashboard/StatsWidget";
import { SiliconRepublicWidget } from "@/components/dashboard/SiliconRepublicWidget";
import type { ProfileRow, ApplicationRow } from "@/types/database";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [profileRes, appsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("first_name, job_titles, country, industry, years_experience")
      .eq("id", user!.id)
      .single(),
    supabase
      .from("applications")
      .select("status")
      .eq("user_id", user!.id),
  ]);

  const profile = profileRes.data as Pick<
    ProfileRow,
    "first_name" | "job_titles" | "country" | "industry" | "years_experience"
  > | null;

  const applications = (appsRes.data ?? []) as Pick<ApplicationRow, "status">[];

  const counts = {
    applied: 0,
    recruiter_screen: 0,
    interview_loop: 0,
    offer: 0,
    rejection: 0,
  };
  for (const app of applications) {
    if (app.status in counts) {
      counts[app.status as keyof typeof counts]++;
    }
  }

  const firstName = profile?.first_name ?? "there";
  const greeting = getGreeting();
  const countryInfo = COUNTRIES.find((c) => c.code === profile?.country);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-1">
            {greeting}
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white">
            {firstName} 👋 {countryInfo?.flag ?? ""}
          </h1>
        </div>
        <Link href="/settings">
          <Button
            variant="outline"
            size="sm"
            className="border-white/20 text-zinc-400 hover:text-white hover:bg-white/10 bg-transparent hidden sm:flex items-center gap-1.5 h-8"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
            Settings
          </Button>
        </Link>
      </div>

      {/* Quote */}
      <QuoteWidget firstName={firstName} />

      {/* Profile summary strip */}
      {profile && (
        <div className="bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm px-5 py-3 flex items-center gap-6 flex-wrap">
          {countryInfo && (
            <span className="text-sm text-zinc-200 font-medium">
              {countryInfo.flag} {countryInfo.name}
            </span>
          )}
          {profile.industry && (
            <span className="text-sm text-zinc-400">{profile.industry}</span>
          )}
          {profile.job_titles && profile.job_titles.length > 0 && (
            <span className="text-sm text-zinc-400">
              {profile.job_titles.slice(0, 2).join(", ")}
            </span>
          )}
          <Link
            href="/settings"
            className="ml-auto text-xs text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1"
          >
            Edit profile <ArrowRightIcon className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <StatsWidget counts={counts} />

      {/* Jobs + News grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <JobsWidget />
        <div className="space-y-6">
          <NewsWidget />
          {profile?.country === "IE" && <SiliconRepublicWidget />}
        </div>
      </div>
    </div>
  );
}
