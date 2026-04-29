"use client";

import { useEffect, useState } from "react";
import { Loader2Icon, ExternalLinkIcon, ZapIcon } from "lucide-react";
import type { SRArticle } from "@/app/api/news/silicon-republic/route";

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function SiliconRepublicWidget() {
  const [articles, setArticles] = useState<SRArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/news/silicon-republic")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles ?? []))
      .catch(() => [])
      .finally(() => setLoading(false));
  }, []);

  if (!loading && articles.length === 0) return null;

  return (
    <div className="bg-[#16161F] rounded-2xl border border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-emerald-500 flex items-center justify-center">
            <ZapIcon className="w-3 h-3 text-white" />
          </div>
          <h2 className="text-sm font-bold text-white tracking-tight">Silicon Republic</h2>
          <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/20">Ireland Tech</span>
        </div>
        <a
          href="https://www.siliconrepublic.com/jobs"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-400 font-semibold hover:text-indigo-300"
        >
          More →
        </a>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-10">
          <Loader2Icon className="w-4 h-4 animate-spin text-white/20" />
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="divide-y divide-white/[0.06]">
          {articles.map((a, i) => (
            <a
              key={i}
              href={a.link}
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
                {a.description && (
                  <p className="text-[11px] text-zinc-500 mt-1 line-clamp-1">{a.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-zinc-600">{timeAgo(a.pubDate)}</span>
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
