import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useMineralNews } from '../../data/useMineralNews';
import type { MineralNewsArticle } from '../../types/news';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

function NewsItem({
  article,
  onImageError,
}: {
  article: MineralNewsArticle;
  onImageError: (url: string) => void;
}) {
  return (
    <li className="border-t-2 border-black py-5 first:border-0 first:pt-0 first:pb-5">
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-stretch gap-4 text-left transition hover:text-[#07406b] focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-1"
      >
        <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100">
          {article.image ? (
            <img
              src={article.image}
              alt=""
              className="h-full w-full object-cover"
              onError={() => onImageError(article.url)}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs font-medium uppercase text-slate-400">
              News
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 flex flex-col justify-center gap-1">
          <span className="line-clamp-2 text-[0.9375rem] leading-snug text-slate-700">
            {article.title}
          </span>
          <span className="text-sm text-slate-500">{formatDate(article.publishedAt)}</span>
        </span>
      </a>
    </li>
  );
}

export function MineralNewsSidebar() {
  const { articles, loading } = useMineralNews();
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(() => new Set());
  const onImageError = useCallback((url: string) => {
    setFailedImageUrls((prev) => new Set([...prev, url]));
  }, []);
  const display = articles
    .filter((a) => !failedImageUrls.has(a.url))
    .slice(0, 4);

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-black bg-white p-4 shadow-sm transition hover:shadow-md hover:border-[#07406b]/30">
      <div className="flex shrink-0 items-center justify-between gap-2 pb-3">
        <h4 className="shrink-0 text-xl font-bold text-slate-800">Mineral resources news</h4>
        <Link
          to="/news"
          className="shrink-0 text-sm font-medium text-[#07406b] hover:text-[#052d4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#07406b]"
        >
          See all
        </Link>
      </div>
      <div className="mb-3 border-b-2 border-black" aria-hidden />
      {loading ? (
        <ul className="mt-0 min-h-0 flex-1 space-y-0">
          <li className="skeleton h-9 rounded" />
          <li className="skeleton mt-1.5 h-9 rounded" />
          <li className="skeleton mt-1.5 h-9 rounded" />
        </ul>
      ) : (
        <ul className="mt-0 min-h-0 flex-1 list-none overflow-y-auto pl-0">
          {display.map((article, i) => (
            <NewsItem
              key={`${article.url}-${i}`}
              article={article}
              onImageError={onImageError}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
