import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/anthropic";

export const dynamic = "force-dynamic";

export interface FitAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  experience_fit: string;
  skills_fit: string;
  technical_fit: string;
  recommendation: string;
}

const FALLBACK: FitAnalysis = {
  score: 0,
  summary: "Unable to analyse fit at this time.",
  strengths: [],
  gaps: [],
  experience_fit: "Analysis unavailable.",
  skills_fit: "Analysis unavailable.",
  technical_fit: "Analysis unavailable.",
  recommendation: "Please try again later.",
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("cv_text, first_name, job_titles, years_experience, industry")
    .eq("id", user.id)
    .single();

  if (!profile?.cv_text) {
    return NextResponse.json({ error: "no_cv" }, { status: 200 });
  }

  let body: { jobTitle?: string; company?: string; description?: string; location?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { jobTitle = "", company = "", description = "", location = "" } = body;

  const userPrompt = `Job: ${jobTitle} at ${company} (${location})
Job Description: ${description}

Candidate CV:
${profile.cv_text}

Provide a structured analysis in this exact JSON format:
{
  "score": <0-100 integer, overall fit score>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "gaps": ["<gap 1>", "<gap 2>"],
  "experience_fit": "<one sentence on experience match>",
  "skills_fit": "<one sentence on skills match>",
  "technical_fit": "<one sentence on technical ability match>",
  "recommendation": "<one actionable sentence>"
}`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system:
        "You are a career coach. Analyze the fit between a candidate's CV and a job posting. Be concise, honest but encouraging. Do not exaggerate. Respond with valid JSON only — no markdown, no code fences.",
      messages: [{ role: "user", content: userPrompt }],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";

    // Strip markdown code fences if Claude wraps the JSON
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/, "")
      .trim();

    let analysis: FitAnalysis;
    try {
      analysis = JSON.parse(cleaned) as FitAnalysis;
      // Clamp score to 0-100
      analysis.score = Math.min(100, Math.max(0, Math.round(analysis.score)));
    } catch {
      console.error("[analyze] Failed to parse Claude response:", raw);
      return NextResponse.json(FALLBACK);
    }

    return NextResponse.json(analysis);
  } catch (err) {
    console.error("[analyze] Anthropic error:", err);
    return NextResponse.json(FALLBACK);
  }
}
