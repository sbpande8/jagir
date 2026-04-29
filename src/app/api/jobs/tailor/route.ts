import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/anthropic";

export const dynamic = "force-dynamic";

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
    .select("cv_text")
    .eq("id", user.id)
    .single();

  if (!profile?.cv_text) {
    return NextResponse.json({ error: "no_cv" }, { status: 200 });
  }

  let body: { jobTitle?: string; company?: string; description?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { jobTitle = "", company = "", description = "" } = body;

  const userPrompt = `Job: ${jobTitle} at ${company}
Job Description: ${description}

Original CV:
${profile.cv_text}

Write a tailored version of this CV optimised for the role above.
Rules:
- Do NOT invent skills, experience, or achievements not in the original
- DO reorder and emphasise relevant experience
- DO rewrite bullet points to align with job keywords
- Keep the same overall structure
- Output plain text, not markdown

Output the tailored CV text only.`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      system:
        "You are a professional CV writer. Tailor the candidate's CV for a specific role. Be honest — don't invent experience they don't have. Only reframe and emphasise what's genuinely there.",
      messages: [{ role: "user", content: userPrompt }],
    });

    const tailored_cv =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";

    return NextResponse.json({ tailored_cv });
  } catch (err) {
    console.error("[tailor] Anthropic error:", err);
    return NextResponse.json(
      { error: "Failed to generate tailored CV" },
      { status: 500 }
    );
  }
}
