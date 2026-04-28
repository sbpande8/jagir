import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const country = formData.get("country") as string;
  const countryCode = formData.get("countryCode") as string;
  const city = formData.get("city") as string;
  const industry = formData.get("industry") as string;
  const yearsExperience = Number(formData.get("yearsExperience") ?? 0);
  const jobTitlesRaw = formData.get("jobTitles") as string;
  const cvFile = formData.get("cv") as File | null;

  let jobTitles: string[] = [];
  try {
    jobTitles = JSON.parse(jobTitlesRaw || "[]");
  } catch {
    jobTitles = [];
  }

  // Upload CV to Supabase Storage if provided
  let cvUrl: string | null = null;
  let cvText: string | null = null;

  if (cvFile && cvFile.size > 0) {
    const buffer = Buffer.from(await cvFile.arrayBuffer());
    const storagePath = `${user.id}/original.pdf`;

    const { error: uploadError } = await supabase.storage
      .from("cv-uploads")
      .upload(storagePath, buffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (!uploadError) {
      cvUrl = storagePath;
      // CV text extraction (Phase 4 — AI features)
      // For now we store the path; extraction added when AI routes are built
    }
  }

  // Upsert profile
  const { error } = await supabase
    .from("profiles")
    .update({
      country,
      country_code: countryCode,
      city: city || null,
      industry: industry || null,
      job_titles: jobTitles,
      years_experience: yearsExperience,
      cv_url: cvUrl,
      cv_text: cvText,
      onboarding_completed: true,
      onboarding_step: "complete",
    })
    .eq("id", user.id);

  if (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
