'use server';

type FinnhubNews = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

type FinnhubQuote = {
  c: number; // current price
  d: number; // change
  dp: number; // percent change
  h: number; // high price of the day
  l: number; // low price of the day
  o: number; // open price of the day
  pc: number; // previous close price
};

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

async function fetchFromFinnhub(endpoint: string, params: Record<string, string>) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || apiKey === '') {
    console.warn('Finnhub API key is not configured. Please add FINNHUB_API_KEY to your .env file.');
    return null;
  }

  const url = new URL(`${FINNHUB_BASE_URL}/${endpoint}`);
  url.search = new URLSearchParams({ ...params, token: apiKey }).toString();

  try {
    const response = await fetch(url.toString());
    if (!response.ok) {
      const errorData = await response.json();
      console.error(`Finnhub API request failed with status: ${response.status}`, errorData.message);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching from Finnhub API:', error);
    return null;
  }
}

export async function fetchNewsFromFinnhub(query: string) {
  return await fetchFromFinnhub('company-news', {
    symbol: query,
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
    to: new Date().toISOString().split('T')[0],
  }) as Promise<FinnhubNews[] | null>;
}

export async function getLatestPrice(symbol: string): Promise<number> {
    const quote = await fetchFromFinnhub('quote', { symbol }) as FinnhubQuote | null;
    if (!quote || typeof quote.c !== 'number') {
        console.error(`Could not fetch a valid price for ${symbol} from Finnhub.`);
        // As a fallback, throw an error to let the AI know it couldn't get the data.
        throw new Error(`Failed to retrieve real-time price data for symbol: ${symbol}. The symbol might be incorrect or the API service may be down.`);
    }
    return quote.c;
}
