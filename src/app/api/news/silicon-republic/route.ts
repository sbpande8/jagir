import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export interface SRArticle {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  image: string | null;
}

function extractTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, "i"));
  return match ? match[1].trim() : "";
}

function decodeEntities(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function extractAttr(xml: string, tag: string, attr: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*${attr}="([^"]*)"`, "i"));
  return match ? match[1] : "";
}

const JOB_KEYWORDS = ["job", "hire", "hiring", "career", "recruit", "talent", "employ", "work", "salary", "tech job", "workforce", "layoff", "redundan"];

function isJobRelated(text: string): boolean {
  const lower = text.toLowerCase();
  return JOB_KEYWORDS.some((kw) => lower.includes(kw));
}

function parseRSS(xml: string): SRArticle[] {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  const all = items.slice(0, 20).map((item) => {
    const title = decodeEntities(extractTag(item, "title"));
    const link = extractTag(item, "link") || extractAttr(item, "link", "href");
    const description = decodeEntities(extractTag(item, "description").replace(/<[^>]+>/g, "")).slice(0, 200);
    const pubDate = extractTag(item, "pubDate");
    // Try enclosure url, media:content url, or og:image
    const image =
      extractAttr(item, "enclosure", "url") ||
      extractAttr(item, "media:content", "url") ||
      extractAttr(item, "media:thumbnail", "url") ||
      null;

    return { title, link, description, pubDate, image };
  }).filter((a) => a.title && a.link);

  const filtered = all.filter((a) => isJobRelated(a.title + " " + a.description));
  return (filtered.length > 0 ? filtered : all).slice(0, 6);
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const res = await fetch("https://www.siliconrepublic.com/feed/", {
      next: { revalidate: 21600 }, // 6 hours
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Jagir/1.0)" },
    });

    if (!res.ok) {
      return NextResponse.json({ articles: [] });
    }

    const xml = await res.text();
    const articles = parseRSS(xml);
    return NextResponse.json({ articles });
  } catch {
    return NextResponse.json({ articles: [] });
  }
}
