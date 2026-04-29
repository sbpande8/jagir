import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { QuoteRow } from "@/types/database";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Pick a random quote — deterministic per day per user to avoid flicker on refresh
  const { data } = await supabase
    .from("quotes")
    .select("id, text, author");

  const quotes = (data ?? []) as Pick<QuoteRow, "id" | "text" | "author">[];
  if (quotes.length === 0) {
    return NextResponse.json({ quote: null });
  }

  // Use current day + user id hash for stable daily rotation
  const seed = new Date().toDateString() + user.id;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const quote = quotes[hash % quotes.length];

  return NextResponse.json({ quote });
}
