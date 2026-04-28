import { createClient } from "@/lib/supabase/server";
import { SparklesIcon, BriefcaseIcon, ClipboardListIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ProfileRow } from "@/types/database";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("profiles")
    .select("first_name, job_titles, country, industry")
    .eq("id", user!.id)
    .single();

  const profile = data as Pick<
    ProfileRow,
    "first_name" | "job_titles" | "country" | "industry"
  > | null;

  const firstName = profile?.first_name ?? "there";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {firstName} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Your job search dashboard is being built. More features arriving soon.
        </p>
      </div>

      {/* Profile summary */}
      {profile && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <SparklesIcon className="w-4 h-4 text-indigo-600" />
            Your profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                Looking in
              </p>
              <p className="font-medium text-slate-800">
                {profile.country || "—"}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                Industry
              </p>
              <p className="font-medium text-slate-800">
                {profile.industry || "—"}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                Targeting
              </p>
              <p className="font-medium text-slate-800">
                {profile.job_titles?.slice(0, 2).join(", ") || "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Coming soon widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ComingSoonCard
          icon={<BriefcaseIcon className="w-6 h-6 text-indigo-500" />}
          title="Jobs for You"
          description="Personalised job listings from top boards, matched to your profile."
          phase="Phase 3"
        />
        <ComingSoonCard
          icon={<ClipboardListIcon className="w-6 h-6 text-emerald-500" />}
          title="My Applications"
          description="Track every application through your pipeline in one place."
          phase="Phase 3"
          cta={
            <Link href="/applications">
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                Go to Applications →
              </Button>
            </Link>
          }
        />
      </div>
    </div>
  );
}

function ComingSoonCard({
  icon,
  title,
  description,
  phase,
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  phase: string;
  cta?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
        <span className="text-xs font-medium bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-100">
          {phase}
        </span>
      </div>
      <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed mb-4">
        {description}
      </p>
      {cta}
    </div>
  );
}
