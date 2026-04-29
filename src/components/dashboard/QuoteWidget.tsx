"use client";

import { useEffect, useState } from "react";
import { SparklesIcon } from "lucide-react";

interface Quote {
  text: string;
  author: string;
}

export function QuoteWidget({ firstName }: { firstName: string }) {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    fetch("/api/ai/quote")
      .then((r) => r.json())
      .then((d) => setQuote(d.quote ?? null))
      .catch(() => null);
  }, []);

  if (!quote) return null;

  return (
    <div className="bg-[#16161F] border border-white/[0.07] rounded-2xl px-6 py-5 flex items-start gap-4 shadow-[0_1px_0_rgba(255,255,255,0.04),_0_8px_32px_rgba(0,0,0,0.4)]">
      <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
        <SparklesIcon className="w-4 h-4 text-amber-400" />
      </div>
      <div>
        <p className="text-sm font-medium text-white leading-relaxed">
          &ldquo;{quote.text}&rdquo;
        </p>
        <p className="text-xs text-zinc-500 mt-1.5">
          For you, {firstName} · {quote.author}
        </p>
      </div>
    </div>
  );
}
