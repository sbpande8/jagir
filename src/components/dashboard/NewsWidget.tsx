"use client";

import { useEffect, useState } from "react";
import { NewspaperIcon, Loader2Icon, ExternalLinkIcon } from "lucide-react";
import type { NewsArticle } from "@/types";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NewsWidget() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  // Show up to 6 articles

  useEffect(() => {
    fetch("/api/news/feed")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles ?? []))
      .catch(() => [])
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.07] flex items-center gap-2">
        <NewspaperIcon className="w-4 h-4 text-zinc-500" />
        <h2 className="text-sm font-bold text-white tracking-tight">Job Market News</h2>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-10">
          <Loader2Icon className="w-4 h-4 animate-spin text-white/20" />
        </div>
      )}

      {!loading && articles.length === 0 && (
        <div className="py-10 text-center px-6">
          <p className="text-sm text-zinc-500">
            Add your GNews API key to see industry news.
          </p>
          <p className="text-xs text-zinc-600 mt-1">Set GNEWS_API_KEY in .env.local</p>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="divide-y divide-white/[0.06]">
          {articles.map((a, i) => (
            <a
              key={i}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-4 px-6 py-4 hover:bg-white/[0.04] transition-colors group"
            >
              {a.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.image}
                  alt=""
                  className="w-16 h-12 rounded-lg object-cover shrink-0 bg-white/5"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                  {a.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-zinc-500 font-medium">{a.source.name}</span>
                  <span className="text-[10px] text-zinc-600">·</span>
                  <span className="text-[10px] text-zinc-500">{timeAgo(a.publishedAt)}</span>
                  <ExternalLinkIcon className="w-2.5 h-2.5 text-white/20 group-hover:text-indigo-400 ml-auto shrink-0 transition-colors" />
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
