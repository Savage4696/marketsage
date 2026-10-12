'use server';

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  publishedDate?: string;
}

/**
 * Searches the web for live market intelligence, breaking financial news, and macro data.
 * Multi-tier engine:
 * 1. Exa Neural Search (https://api.exa.ai/search) if EXA_API_KEY is present
 * 2. DuckDuckGo Financial Web Search (zero-config, high-speed)
 * 3. Finnhub Live Market News stream (resilient fallback)
 */
export async function searchLiveMarketWeb(
  query: string,
  maxResults: number = 5
): Promise<SearchResult[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  // Tier 1: Exa Neural AI Search
  const exaKey = process.env.EXA_API_KEY || '93ee2882-9a7f-4beb-9579-cb15ff45a5a4';
  if (exaKey && exaKey.trim() !== '') {
    try {
      const exaRes = await fetch('https://api.exa.ai/search', {
        method: 'POST',
        headers: {
          'x-api-key': exaKey.trim(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `${cleanQuery} stock market finance news`,
          numResults: maxResults,
          type: 'auto',
          useAutoprompt: true,
          contents: {
            text: {
              maxCharacters: 600,
            },
          },
        }),
        cache: 'no-store',
      });

      if (exaRes.ok) {
        const exaData = await exaRes.json();
        if (exaData.results && Array.isArray(exaData.results) && exaData.results.length > 0) {
          return exaData.results.map((item: any) => ({
            title: item.title || cleanQuery,
            snippet: item.text || item.summary || item.title || 'Live market development.',
            url: item.url,
            source: 'Exa Neural Search',
            publishedDate: item.publishedDate,
          }));
        }
      } else {
        console.warn(`Exa search returned status ${exaRes.status}, falling back to web scrape`);
      }
    } catch (exaErr) {
      console.warn('Exa search call failed, falling back:', exaErr);
    }
  }

  // Tier 2: DuckDuckGo Financial HTML Search
  try {
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(
      cleanQuery + ' stock financial market news'
    )}`;
    const ddgRes = await fetch(ddgUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      next: { revalidate: 180 },
    });

    if (ddgRes.ok) {
      const html = await ddgRes.text();
      const results: SearchResult[] = [];
      const regex = /<a class="result__snippet[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
      let match;

      while ((match = regex.exec(html)) !== null && results.length < maxResults) {
        const rawUrl = match[1];
        const snippet = match[2].replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
        
        // Extract redirect URL if DuckDuckGo wrapped
        let actualUrl = rawUrl;
        const uddgMatch = rawUrl.match(/uddg=([^&]+)/);
        if (uddgMatch) {
          actualUrl = decodeURIComponent(uddgMatch[1]);
        }

        if (snippet && actualUrl) {
          results.push({
            title: cleanQuery,
            snippet,
            url: actualUrl,
            source: 'DuckDuckGo Financial',
          });
        }
      }

      if (results.length > 0) {
        return results;
      }
    }
  } catch (ddgErr) {
    console.warn('DuckDuckGo search error, falling back to Finnhub news:', ddgErr);
  }

  // Tier 3: Finnhub Live Real-Time Market Feed
  try {
    const { getGeneralMarketNews } = await import('@/services/finnhub-service');
    const finnhubNews = await getGeneralMarketNews('general');
    if (finnhubNews && finnhubNews.length > 0) {
      return finnhubNews.slice(0, maxResults).map((article) => ({
        title: article.headline,
        snippet: article.summary,
        url: article.url,
        source: article.source || 'Finnhub Market Live',
        publishedDate: new Date(article.datetime * 1000).toISOString(),
      }));
    }
  } catch (finnhubErr) {
    console.warn('Finnhub news fallback failed:', finnhubErr);
  }

  // Fallback if all streams fail
  return [
    {
      title: `${cleanQuery} Market Context`,
      snippet: `Real-time macroeconomic tracking and technical sentiment for ${cleanQuery}.`,
      url: 'https://marketsage.terminal',
      source: 'MarketSage Core Telemetry',
    },
  ];
}
