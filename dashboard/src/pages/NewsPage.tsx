import { useState, useCallback } from 'react';
import { useMineralNews } from '../data/useMineralNews';
import { AppHeader } from '../components/layout/AppHeader';
import { TopNav } from '../components/layout/TopNav';
import { Footer } from '../components/layout/Footer';
import { CardModal } from '../components/ui/CardModal';
import type { MineralNewsArticle } from '../types/news';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { dateStyle: 'medium' });
  } catch {
    return '';
  }
}

function ArticleCard({
  article,
  onClick,
  onImageError,
  showImage = true,
}: {
  article: MineralNewsArticle;
  onClick: () => void;
  onImageError: (url: string) => void;
  showImage?: boolean;
}) {
  const hasImage = article.image && showImage;
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:scale-[1.02] hover:border-[#07406b]/40 hover:shadow-md focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-2 sm:rounded-xl sm:p-4"
    >
      {hasImage ? (
        <img
          src={article.image}
          alt=""
          className="mb-2 h-28 w-full rounded-lg object-cover sm:mb-3 sm:h-40"
          onError={() => onImageError(article.url)}
        />
      ) : (
        <div className="mb-2 flex h-28 w-full items-center justify-center rounded-lg bg-slate-100 text-xs font-medium uppercase text-slate-400 sm:mb-3 sm:h-40 sm:text-sm">
          News
        </div>
      )}
      <h3 className="text-base font-bold text-slate-900 line-clamp-2 sm:text-lg">
        {article.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
        {article.description}
      </p>
      <div className="mt-3 flex items-center justify-between text-[0.75rem] text-slate-500">
        <span>{article.source}</span>
        <span>{formatDate(article.publishedAt)}</span>
      </div>
      <span className="mt-2 inline-block text-sm font-medium text-[#07406b]">
        Read more →
      </span>
    </button>
  );
}

export function NewsPage() {
  const { articles, loading, error, refetch } = useMineralNews();
  const [expandedArticle, setExpandedArticle] = useState<MineralNewsArticle | null>(null);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(() => new Set());
  const onImageError = useCallback((url: string) => {
    setFailedImageUrls((prev) => new Set([...prev, url]));
  }, []);
  /** Show all articles; use placeholder when image failed or missing */
  const displayArticles = articles;
  const cap = Math.floor(displayArticles.length / 3) * 3;
  const gridArticles = cap > 0 ? displayArticles.slice(0, cap) : displayArticles;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader title="Mineral Resources News" showBack />
      <TopNav />
      <div className="border-b-2 border-slate-200 bg-white" aria-hidden />

      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {error && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {error}. Using placeholder content. Set <code className="rounded bg-amber-100 px-1">VITE_GNEWS_API_KEY</code> in .env (local) or in Vercel → Project → Settings → Environment Variables (deployed), then redeploy to show live news.
            </div>
          )}
          {loading ? (
            <div className="grid gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="skeleton h-40 rounded-lg sm:h-48 sm:rounded-xl" />
              ))}
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={refetch}
                  className="rounded-lg bg-[#07406b] px-3 py-1.5 text-sm font-medium text-white transition hover:bg-[#052d4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07406b]"
                >
                  Refresh
                </button>
              </div>
              {displayArticles.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">
                  No articles yet. Set <code className="rounded bg-slate-100 px-1">VITE_GNEWS_API_KEY</code> in .env (local) or in Vercel env vars and redeploy, then click Refresh to load news.
                </p>
              ) : (
                <div className="grid gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {gridArticles.map((article, i) => (
                    <ArticleCard
                      key={`${article.url}-${i}`}
                      article={article}
                      onClick={() => setExpandedArticle(article)}
                      onImageError={onImageError}
                      showImage={!failedImageUrls.has(article.url)}
                    />
                  ))}
                </div>
              )}
              {expandedArticle && (
                <CardModal
                  open={!!expandedArticle}
                  onClose={() => setExpandedArticle(null)}
                  maxWidth="xl"
                >
                  {expandedArticle.image && (
                    <img
                      src={expandedArticle.image}
                      alt=""
                      className="mb-4 h-56 w-full rounded-xl object-cover"
                    />
                  )}
                  <h2 id="card-modal-title" className="text-xl font-bold text-slate-900">
                    {expandedArticle.title}
                  </h2>
                  <p className="mt-3 text-slate-600">
                    {expandedArticle.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                    <span>{expandedArticle.source}</span>
                    <span>{formatDate(expandedArticle.publishedAt)}</span>
                  </div>
                  <a
                    href={expandedArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-lg bg-[#07406b] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#052d4d] focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-2"
                  >
                    Read full article →
                  </a>
                </CardModal>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
