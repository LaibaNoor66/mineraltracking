/// <reference types="node" />
/**
 * Vercel serverless proxy for GNews API.
 * Keeps the API key server-side and avoids CORS (browser cannot call gnews.io directly).
 *
 * In Vercel: set GNEWS_API_KEY (or VITE_GNEWS_API_KEY) in Project → Settings → Environment Variables.
 */

const GNEWS_QUERY = 'mining mineral resources';
const GNEWS_MAX = 30;

export async function GET(): Promise<Response> {
  const apiKey =
    process.env.GNEWS_API_KEY ??
    process.env.VITE_GNEWS_API_KEY;

  if (!apiKey?.trim()) {
    return Response.json(
      { error: 'GNEWS_API_KEY not configured on server' },
      { status: 500 }
    );
  }

  const params = new URLSearchParams({
    q: GNEWS_QUERY,
    lang: 'en',
    max: String(GNEWS_MAX),
    apikey: apiKey.trim(),
  });

  const res = await fetch(`https://gnews.io/api/v4/search?${params}`);

  if (!res.ok) {
    const text = await res.text();
    return Response.json(
      { error: `GNews API error: ${res.status}`, details: text },
      { status: res.status }
    );
  }

  const data = await res.json();
  return Response.json(data);
}
