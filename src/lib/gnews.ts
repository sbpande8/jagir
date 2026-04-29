import type { NewsArticle } from "@/types";

const BASE = "https://gnews.io/api/v4/search";

// In-memory cache: key → { articles, expiresAt }
const cache = new Map<string, { articles: NewsArticle[]; expiresAt: number }>();
const TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const GNEWS_SUPPORTED = new Set([
  "au","br","ca","cn","eg","fr","de","gr","hk","in","ie","il","it","jp",
  "nl","no","pk","pe","ph","pt","ro","ru","sg","es","se","ch","tw","ua","gb","us"
]);

export async function fetchNews({
  industry,
  country,
  max = 3,
}: {
  industry?: string;
  country?: string;
  max?: number;
}): Promise<NewsArticle[]> {
  const apiKey = process.env.GNEWS_API_KEY;
  if (!apiKey || apiKey === "placeholder-gnews-key") return [];

  const topic = industry
    ? industry.split("&")[0].split("/")[0].split("(")[0].replace(/[^a-zA-Z\s]/g, "").trim()
    : "jobs";
  const q = topic ? `${topic} jobs` : "job market hiring";

  const countryCode = country && GNEWS_SUPPORTED.has(country.toLowerCase())
    ? country.toLowerCase()
    : null;

  const cacheKey = `${q}|${countryCode ?? ""}|${max}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.articles;
  }

  const params = new URLSearchParams({
    q,
    lang: "en",
    max: String(max),
    apikey: apiKey,
    sortby: "publishedAt",
  });
  if (countryCode) params.set("country", countryCode);

  const res = await fetch(`${BASE}?${params.toString()}`, { cache: "no-store" });

  if (!res.ok) {
    console.error("GNews error:", res.status, await res.text());
    return cached?.articles ?? []; // return stale on error rather than empty
  }

  const data = await res.json() as {
    articles?: Array<{
      title: string;
      description: string;
      url: string;
      image: string | null;
      publishedAt: string;
      source: { name: string; url: string };
    }>;
  };

  const articles = (data.articles ?? []).map((a) => ({
    title: a.title,
    description: a.description,
    url: a.url,
    image: a.image,
    publishedAt: a.publishedAt,
    source: a.source,
  }));

  cache.set(cacheKey, { articles, expiresAt: Date.now() + TTL_MS });
  return articles;
}
