import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
import { fetchNews } from "@/lib/gnews";
import type { ProfileRow } from "@/types/database";

async function fetchSiliconRepublic() {
  try {
    const res = await fetch("https://www.siliconrepublic.com/feed/", { cache: "no-store" });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) ?? [];
    return items.slice(0, 6).map((item) => {
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ?? item.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
      const url = item.match(/<link>(.*?)<\/link>/)?.[1] ?? "";
      const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/)?.[1]?.replace(/<[^>]+>/g, "").slice(0, 200) ?? "";
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] ?? "";
      const image = item.match(/url="([^"]+\.(?:jpg|jpeg|png|webp))"/i)?.[1] ?? null;
      return {
        title,
        description,
        url,
        image,
        publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        source: { name: "Silicon Republic", url: "https://www.siliconrepublic.com" },
      };
    }).filter((a) => a.title && a.url);
  } catch {
    return [];
  }
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("profiles")
    .select("industry, country")
    .eq("id", user.id)
    .single();

  const profile = data as Pick<ProfileRow, "industry" | "country"> | null;
  const country = profile?.country?.toUpperCase() ?? "";

  const articles = await fetchNews({
    industry: profile?.industry ?? undefined,
    country: profile?.country ?? undefined,
    max: 6,
  });

  // If GNews failed (rate limit / no key), fall back to Silicon Republic for IE users
  if (articles.length === 0 && country === "IE") {
    const srArticles = await fetchSiliconRepublic();
    return NextResponse.json({ articles: srArticles });
  }

  return NextResponse.json({ articles });
}
