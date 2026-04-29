import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ApplicationRow, ApplicationInsert } from "@/types/database";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", user.id)
    .order("applied_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ applications: (data ?? []) as ApplicationRow[] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Partial<ApplicationInsert>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.job_title || !body.company_name) {
    return NextResponse.json({ error: "job_title and company_name are required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({
      user_id: user.id,
      job_title: body.job_title,
      company_name: body.company_name,
      job_id: body.job_id ?? null,
      job_url: body.job_url ?? null,
      job_location: body.job_location ?? null,
      salary_shown: body.salary_shown ?? null,
      status: body.status ?? "applied",
      applied_date: body.applied_date ?? new Date().toISOString().split("T")[0],
      notes: body.notes ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ application: data as ApplicationRow }, { status: 201 });
}
