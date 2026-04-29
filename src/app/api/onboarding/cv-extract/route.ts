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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const cvFile = formData.get("cv") as File | null;

  if (!cvFile || cvFile.size === 0) {
    return NextResponse.json({ error: "No CV file provided" }, { status: 400 });
  }

  if (cvFile.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
  }

  // Upload CV to Supabase Storage
  const buffer = Buffer.from(await cvFile.arrayBuffer());
  const storagePath = `${user.id}/original.pdf`;

  const { error: uploadError } = await supabase.storage
    .from("cv-uploads")
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (uploadError) {
    console.error("[cv-extract] Storage upload error:", uploadError);
    return NextResponse.json({ error: "Failed to upload CV" }, { status: 500 });
  }

  // Extract text from the PDF using Claude's document understanding
  let cvText = "";
  try {
    const base64 = buffer.toString("base64");

    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 4096,
      system:
        "You are a CV/resume text extractor. Extract all text content from the provided PDF CV/resume. Preserve the structure (sections, bullet points) as plain text. Output only the extracted text — no commentary, no markdown formatting.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64,
              },
            },
            {
              type: "text",
              text: "Extract all text from this CV/resume. Output plain text only.",
            },
          ],
        },
      ],
    });

    cvText =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";
  } catch (err) {
    console.error("[cv-extract] Anthropic extraction error:", err);
    // Fall back to empty text — still save the URL so user can retry
  }

  // Save both the URL and extracted text to the profile
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      cv_url: storagePath,
      cv_text: cvText || null,
    })
    .eq("id", user.id);

  if (updateError) {
    console.error("[cv-extract] Profile update error:", updateError);
    return NextResponse.json({ error: "Failed to save CV data" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    has_text: Boolean(cvText),
    cv_url: storagePath,
  });
}
