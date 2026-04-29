import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
import { searchJobs as searchJSearch } from "@/lib/jsearch";
import { searchReedJobs } from "@/lib/reed";
import { searchJoobleJobs } from "@/lib/jooble";
import { normaliseReed, normaliseJSearch, normaliseJooble, type NormalisedJob } from "@/lib/jobs";
import type { ProfileRow } from "@/types/database";

const REED_COUNTRIES = new Set(["IE", "GB"]);

function dedup(jobs: NormalisedJob[]): NormalisedJob[] {
  const seen = new Set<string>();
  return jobs.filter((job) => {
    const key = `${job.title.toLowerCase()}|${job.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("profiles")
    .select("country, job_titles, city")
    .eq("id", user.id)
    .single();

  const profile = data as Pick<ProfileRow, "country" | "job_titles" | "city"> | null;
  const country = profile?.country?.toUpperCase() ?? "";
  const titles = (profile?.job_titles as string[]) ?? [];
  const city = profile?.city ?? null;

  if (REED_COUNTRIES.has(country)) {
    const countryLocation = country === "IE" ? "Ireland" : "United Kingdom";
    const reedLocation = city || countryLocation;

    // Reed + Jooble in parallel
    const [reedRaw, joobleRaw] = await Promise.all([
      searchReedJobs({ titles, location: reedLocation }).then(async (jobs) => {
        if (jobs.length === 0 && city) {
          const wider = await searchReedJobs({ titles, location: countryLocation });
          if (wider.length === 0 && titles[1]) {
            return searchReedJobs({ titles: [titles[1]], location: countryLocation });
          }
          return wider;
        }
        return jobs;
      }),
      searchJoobleJobs({ titles, country, city }),
    ]);

    console.log("[jobs/feed] Reed:", reedRaw.length, "Jooble:", joobleRaw.length);
    const merged = dedup([
      ...reedRaw.map(normaliseReed),
      ...joobleRaw.map(normaliseJooble),
    ]);
    console.log("[jobs/feed] merged:", merged.length);

    return NextResponse.json({ jobs: merged, source: "combined" });
  }

  // All other countries — Jooble primary, JSearch fallback
  const [joobleRaw, jsearchRaw] = await Promise.all([
    searchJoobleJobs({ titles, country, city }),
    searchJSearch({ titles, perPage: 10 }),
  ]);

  const merged = dedup([
    ...joobleRaw.map(normaliseJooble),
    ...jsearchRaw.map(normaliseJSearch),
  ]);

  return NextResponse.json({ jobs: merged, source: "combined" });
}
