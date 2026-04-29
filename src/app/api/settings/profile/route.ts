import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: NextRequest) {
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

  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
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

  // Upload new CV if provided
  let cvUrl: string | undefined = undefined;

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
    }
  }

  const updatePayload: Record<string, unknown> = {
    first_name: firstName || null,
    last_name: lastName || null,
    country,
    country_code: countryCode,
    city: city || null,
    industry: industry || null,
    job_titles: jobTitles,
    years_experience: yearsExperience,
  };

  if (cvUrl !== undefined) {
    updatePayload.cv_url = cvUrl;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id);

  if (error) {
    console.error("Settings profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
