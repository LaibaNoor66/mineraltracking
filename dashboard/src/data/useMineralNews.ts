import { useState, useEffect, useCallback } from 'react';
import type { MineralNewsArticle } from '../types/news';

const CACHE_KEY = 'mineral-news-cache-v2';
const CACHE_DATE_KEY = 'mineral-news-date-v2';
const QUERY = 'mining mineral resources';
const MAX_ARTICLES = 30;

/** Domains with stable, free-to-read article links (paywalled or redirect-heavy sources excluded) */
const RELIABLE_DOMAINS = new Set([
  'reuters.com', 'apnews.com', 'bbc.com', 'bbc.co.uk', 'theguardian.com',
  'mining.com', 'miningweekly.com', 'mining-technology.com', 'kitco.com',
  'abc.net.au', 'cnbc.com', 'nasdaq.com', 'smh.com.au', 'theconversation.com',
  'abcnews.go.com', 'cnn.com', 'npr.org', 'pbs.org', 'aljazeera.com',
  'france24.com', 'dw.com', 'rfi.fr', 'indiatimes.com', 'economictimes.indiatimes.com',
  'marketwatch.com', 'yahoo.com', 'phys.org', 'sciencedaily.com', 'eenews.net', 'argusmedia.com',
  'miningjournal.net', 'northernminer.com', 'miningglobal.com', 'im-mining.com',
  // Pakistan / South Asia (Balochistan, Reko Diq coverage)
  'dawn.com', 'tribune.com.pk', 'thenews.com.pk', 'express.com.pk', 'geo.tv',
  'dunyanews.tv', 'brecorder.com', 'profit.pakistantoday.com.pk', 'pakistantoday.com.pk',
  'thefinancialdaily.com', 'nation.com.pk', 'dailytimes.com.pk', 'pakobserver.net',
  'hindustantimes.com', 'timesofindia.indiatimes.com', 'thehindu.com', 'indianexpress.com',
  'firstpost.com', 'moneycontrol.com', 'business-standard.com', 'livemint.com',
  // Africa news & finance
  'allafrica.com', 'africanbusiness.com', 'howwemadeitinafrica.com', 'theeastafrican.co.ke',
  'businessdailyafrica.com', 'moneyweb.co.za', 'fin24.com', 'businesslive.co.za',
  'mg.co.za', 'iol.co.za', 'africanfinance.com', 'africa.com', 'cnbcafrica.com',
  'bizcommunity.com', 'esi-africa.com', 'miningreview.com', 'miningmx.com',
  // More global (often returned by GNews)
  'scroll.in', 'wionews.com', 'sputniknews.com', 'aa.com.tr', 'xinhuanet.com',
  'scmp.com', 'channelnewsasia.com', 'straitstimes.com', 'todayonline.com',
  'cna.asia', 'nikkei.com', 'politico.com', 'axios.com', 'thehill.com',
  'usatoday.com', 'latimes.com', 'nbcnews.com', 'cbsnews.com', 'foxnews.com',
  'msnbc.com', 'theatlantic.com', 'vox.com', 'wired.com', 'techcrunch.com',
  'theverge.com', 'engadget.com', 'zdnet.com', 'arstechnica.com', 'cnet.com',
]);

/** Get today's date string (YYYY-MM-DD) for cache invalidation */
function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getHostFromUrl(url: string): string {
  try {
    const u = url?.trim();
    if (!u || !u.startsWith('http')) return '';
    const host = new URL(u).hostname.toLowerCase();
    return host.startsWith('www.') ? host.slice(4) : host;
  } catch {
    return '';
  }
}

/** Exclude URL patterns that often lead to broken, paywalled, or redirect-only pages */
function isLikelyBrokenOrRedirect(url: string): boolean {
  const lower = url?.toLowerCase() ?? '';
  const bad = [
    '/url?', 'redirect', 'outbound', 'go.redirectingat', 'feedproxy', 'feedburner',
    'bit.ly', 't.co', 'ow.ly', 'tinyurl.com', 'buff.ly', 'is.gd', 'wp.me',
    'google.com/url', 'yahoo.com/r/', 'bing.com/ck/', 'doubleclick.net',
    'redirect.viglink', 'out.link', 'ad.doubleclick',
    '/premium/', '/member/', 'paywall',
    'gnews.io', 'news.google.com', 'link.redirect', 'jump.', 'goto=', 'target=',
  ];
  return bad.some((s) => lower.includes(s));
}

/** Only show articles that have a valid external URL (http/https) */
function isValidArticleUrl(url: string): boolean {
  const u = url?.trim();
  return !!u && u !== '#' && (u.startsWith('http://') || u.startsWith('https://'));
}

/** Prefer articles from reliable domains so links tend to work; exclude likely broken/redirect URLs */
function isReliableArticleUrl(url: string): boolean {
  if (!isValidArticleUrl(url) || isLikelyBrokenOrRedirect(url)) return false;
  const host = getHostFromUrl(url);
  return host.length > 0 && RELIABLE_DOMAINS.has(host);
}

const BALOCHISTAN_KEYWORDS = ['balochistan', 'baluchistan', 'reko diq', 'quetta', 'gwadar', 'chagai'];

/** True if article title or description mentions Balochistan / Reko Diq / key places */
function isBalochistanRelated(article: MineralNewsArticle): boolean {
  const text = `${article.title} ${article.description}`.toLowerCase();
  return BALOCHISTAN_KEYWORDS.some((k) => text.includes(k));
}

/** Sort so Balochistan-related articles appear first */
function sortBalochistanFirst(articles: MineralNewsArticle[]): MineralNewsArticle[] {
  return [...articles].sort((a, b) => {
    const aBal = isBalochistanRelated(a) ? 1 : 0;
    const bBal = isBalochistanRelated(b) ? 1 : 0;
    return bBal - aBal;
  });
}

function parseArticle(item: {
  title?: string;
  description?: string;
  url?: string;
  link?: string;
  image?: string;
  publishedAt?: string;
  source?: { name?: string };
}): MineralNewsArticle {
  const url = (item.url ?? item.link ?? '').trim();
  return {
    title: item.title ?? 'No title',
    description: item.description ?? '',
    url: url || '#',
    image: item.image,
    publishedAt: item.publishedAt ?? new Date().toISOString(),
    source: item.source?.name ?? 'Unknown',
  };
}

export function useMineralNews(): {
  articles: MineralNewsArticle[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
} {
  const [articles, setArticles] = useState<MineralNewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async (forceRefresh = false) => {
    const apiKey = import.meta.env.VITE_GNEWS_API_KEY;
    const cachedDate = typeof localStorage !== 'undefined' ? localStorage.getItem(CACHE_DATE_KEY) : null;
    const today = todayKey();

    // Use cache only if we have same-day data, user didn't click Refresh, and cache has enough articles
    if (!forceRefresh && cachedDate === today) {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as MineralNewsArticle[];
          if (Array.isArray(parsed) && parsed.length >= 2) {
            const withValid = parsed.filter((a) => isValidArticleUrl(a.url));
            if (withValid.length >= 2) {
              const reliable = withValid.filter((a) => isReliableArticleUrl(a.url));
              const rest = withValid.filter((a) => !isReliableArticleUrl(a.url));
              const combined = [...reliable, ...rest].slice(0, 24);
              setArticles(sortBalochistanFirst(combined).slice(0, 12));
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        // ignore cache parse errors
      }
    }

    // In production we use the serverless proxy (/api/news) so the key stays server-side and CORS is avoided.
    const useProxy = import.meta.env.PROD;
    if (!useProxy && (!apiKey || apiKey.trim() === '')) {
      setArticles([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const url = useProxy
        ? `/api/news`
        : `https://gnews.io/api/v4/search?${new URLSearchParams({
            q: QUERY,
            lang: 'en',
            max: String(MAX_ARTICLES),
            apikey: apiKey.trim(),
          })}`;
      const res = await fetch(url);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const msg = (errBody as { error?: string })?.error ?? `News API error: ${res.status}`;
        throw new Error(msg);
      }
      const data = (await res.json()) as {
        articles?: Array<{
          title?: string;
          description?: string;
          url?: string;
          image?: string;
          publishedAt?: string;
          source?: { name?: string };
        }>;
      };
      const rawList = Array.isArray(data.articles) ? data.articles.map(parseArticle) : [];
      const withValidUrl = rawList.filter((a) => isValidArticleUrl(a.url));
      const reliable = withValidUrl.filter((a) => isReliableArticleUrl(a.url));
      const rest = withValidUrl.filter((a) => !isReliableArticleUrl(a.url));
      const combined = [...reliable, ...rest].slice(0, 24);
      const sorted = sortBalochistanFirst(combined).slice(0, 12);
      setArticles(sorted);
      if (sorted.length >= 2 && typeof localStorage !== 'undefined') {
        localStorage.setItem(CACHE_KEY, JSON.stringify(sorted));
        localStorage.setItem(CACHE_DATE_KEY, today);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load news';
      setError(message);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return { articles, loading, error, refetch: () => fetchNews(true) };
}
