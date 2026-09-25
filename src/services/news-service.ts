'use server';

type NewsApiArticle = {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

type NewsApiResponse = {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
  message?: string;
};

import { getGeneralMarketNews } from '@/services/finnhub-service';

export async function fetchNewsFromAPI({
  categories,
}: {
  categories: string[];
}): Promise<NewsApiArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey || apiKey === '') {
    try {
      const finnhubNews = await getGeneralMarketNews('general');
      if (finnhubNews && finnhubNews.length > 0) {
        return finnhubNews.slice(0, 10).map((article) => ({
          source: {
            id: article.source.toLowerCase().replace(/\s+/g, '-'),
            name: article.source || 'Finnhub Market News',
          },
          author: article.source || 'Financial Desk',
          title: article.headline,
          description: article.summary,
          url: article.url,
          urlToImage: article.image || null,
          publishedAt: new Date(article.datetime * 1000).toISOString(),
          content: article.summary,
        }));
      }
    } catch (err) {
      console.warn('Finnhub news fetch failed, using fallback:', err);
    }
    return getFallbackNews(categories);
  }

  const query = categories.join(' OR ');
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=8&sortBy=publishedAt&language=en`;

  try {
    const response = await fetch(url);
    const data: NewsApiResponse = await response.json();

    if (!response.ok || data.status !== 'ok') {
      console.error(`NewsAPI request failed:`, data.message);
      return getFallbackNews(categories);
    }
    return data.articles;
  } catch (error) {
    console.error('Error fetching news from NewsAPI:', error);
    return getFallbackNews(categories);
  }
}


function getFallbackNews(categories: string[]): NewsApiArticle[] {
  const now = new Date();
  const allMockArticles: (NewsApiArticle & { category: string })[] = [
    {
      source: { id: 'bloomberg', name: 'Bloomberg Market Watch' },
      author: 'Financial Desk',
      title: 'Tech Giants Lead Wall Street Rally as Semiconductor Demand Accelerates',
      description: 'Major tech indices surged to new highs today as AI infrastructure investments and chipmakers posted strong quarterly guidance, buoying broader market sentiment.',
      url: 'https://www.bloomberg.com',
      urlToImage: null,
      publishedAt: new Date(now.getTime() - 15 * 60000).toISOString(),
      content: 'Semiconductor stocks led gainers today...',
      category: 'stocks',
    },
    {
      source: { id: 'reuters', name: 'Reuters Financial' },
      author: 'Macro Analysts',
      title: 'Federal Reserve Signals Caution on Interest Rate Cuts Amid Sticky Inflation',
      description: 'Fed officials emphasized a data-dependent approach to future monetary policy moves, noting strong labor market data and persistent core inflation pressures.',
      url: 'https://www.reuters.com',
      urlToImage: null,
      publishedAt: new Date(now.getTime() - 45 * 60000).toISOString(),
      content: 'Central bankers signaled patience during the recent summit...',
      category: 'stocks',
    },
    {
      source: { id: 'coindesk', name: 'CoinDesk Pro' },
      author: 'Crypto Insight',
      title: 'Bitcoin Consolidates Above Key Support Level as Institutional Inflows Continue',
      description: 'Spot ETF inflows hit record momentum this week as Bitcoin stabilized above $65,000, with analysts predicting lower volatility ahead of major network updates.',
      url: 'https://www.coindesk.com',
      urlToImage: null,
      publishedAt: new Date(now.getTime() - 90 * 60000).toISOString(),
      content: 'Institutional interest in digital assets remains robust...',
      category: 'crypto',
    },
    {
      source: { id: 'financial-times', name: 'Financial Times' },
      author: 'Forex Desk',
      title: 'US Dollar Index Rebounds Ahead of Key Non-Farm Payrolls Report',
      description: 'The greenback gained ground against major currency pairs as Treasury yields ticked upward, reflecting trader expectations for upcoming economic releases.',
      url: 'https://www.ft.com',
      urlToImage: null,
      publishedAt: new Date(now.getTime() - 150 * 60000).toISOString(),
      content: 'Currency markets reflected cautious positioning...',
      category: 'forex',
    },
    {
      source: { id: 'wsj', name: 'Wall Street Journal' },
      author: 'Commodities Team',
      title: 'Crude Oil Prices Steady Amid Supply Constraints and Global Energy Demand',
      description: 'Brent and WTI crude futures fluctuated near multi-month highs as production caps and global shipping logistics influenced supply expectations.',
      url: 'https://www.wsj.com',
      urlToImage: null,
      publishedAt: new Date(now.getTime() - 240 * 60000).toISOString(),
      content: 'Energy markets closely tracked supply inventory figures...',
      category: 'commodities',
    },
  ];

  if (!categories || categories.length === 0) return allMockArticles;
  const filtered = allMockArticles.filter(a => categories.includes(a.category));
  return filtered.length > 0 ? filtered : allMockArticles;
}
