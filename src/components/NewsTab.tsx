"use client";
import { useState, useEffect } from "react";
import type { MatchNews, NewsItem } from "@/lib/news";

function timeAgo(dateIso: string): string {
  const diff = Date.now() - new Date(dateIso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(dateIso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="news-card rounded-lg border border-slate-700/30 bg-slate-800/30 overflow-hidden hover:border-slate-600/50 transition-colors">
      {item.image_url && (
        <img
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          className="w-full h-32 object-cover opacity-80"
        />
      )}
      <div className="p-4">
        <h4 className="text-sm font-semibold text-slate-200 mb-1.5 line-clamp-2">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors">
            {item.title}
          </a>
        </h4>
        <div className="flex items-center gap-2 text-[10px] text-slate-500 mb-2">
          <span className="font-medium text-slate-400">{item.source}</span>
          <time dateTime={item.date_iso}>{timeAgo(item.date_iso)}</time>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{item.snippet}</p>
      </div>
    </article>
  );
}

export default function NewsTab({ matchId }: { matchId: string }) {
  const [data, setData] = useState<MatchNews | null>(null);

  useEffect(() => {
    fetch(`/api/news/${matchId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [matchId]);

  if (!data) return <div className="text-slate-500 text-sm p-4">Loading news...</div>;

  return (
    <div role="tabpanel" aria-label="Related News" className="related-news">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.items.map((item, i) => (
          <NewsCard key={i} item={item} />
        ))}
      </div>
      <div className="mt-4 text-[10px] text-slate-600 text-right">
        News fetched {new Date(data.fetched_at_iso).toLocaleString("en-US")}
      </div>
    </div>
  );
}
