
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

export type Candle = {
  o: number[];
  h: number[];
  l: number[];
  c: number[];
  v: number[];
  t: number[];
  s: string;
};


const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

async function fetchFromFinnhub(endpoint: string, params: Record<string, string>) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || apiKey === '') {
    console.warn('Finnhub API key is not configured. Please add FINNHUB_API_KEY to your .env file.');
    throw new Error('Finnhub API key is not configured.');
  }

  const url = new URL(`${FINNHUB_BASE_URL}/${endpoint}`);
  url.search = new URLSearchParams({ ...params, token: apiKey }).toString();

  try {
    const response = await fetch(url.toString(), { next: { revalidate: 60 }}); // Cache for 60s
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Finnhub API request failed with status: ${response.status}`, errorText);
      throw new Error(`Finnhub API request failed: ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching from Finnhub API:', error);
    throw new Error('Failed to fetch data from Finnhub API.');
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
    const quote = await fetchFromFinnhub('quote', { symbol }) as FinnhubQuote;
    if (!quote || typeof quote.c !== 'number') {
        console.error(`Could not fetch a valid price for ${symbol} from Finnhub.`);
        throw new Error(`Failed to retrieve real-time price data for symbol: ${symbol}. The symbol might be incorrect or the API service may be down.`);
    }
    return quote.c;
}

export async function getHistoricalData(symbol: string, resolution: string, count: number): Promise<Candle> {
  const to = Math.floor(Date.now() / 1000);
  // Estimate 'from' timestamp. This is not perfect due to weekends/holidays but is sufficient for this use case.
  let from;
  const now = new Date();
  if (resolution === 'D') {
    const fromDate = new Date(now.getTime());
    fromDate.setDate(now.getDate() - count * 1.5); // fetch a bit more to be safe
    from = Math.floor(fromDate.getTime() / 1000);
  } else if (resolution === 'W') {
    const fromDate = new Date(now.getTime());
    fromDate.setDate(now.getDate() - count * 7 * 1.5); // fetch a bit more to be safe
    from = Math.floor(fromDate.getTime() / 1000);
  } else {
    from = to - (count * resolutionToSeconds(resolution) * 1.5);
  }


  const data = await fetchFromFinnhub('stock/candle', {
    symbol,
    resolution,
    from: from.toString(),
    to: to.toString(),
  }) as Candle;

  if (data.s !== 'ok' || !data.c) {
    throw new Error(`Failed to retrieve historical data for ${symbol}. The API may have returned an error, no data, or the symbol is invalid.`);
  }

  return data;
}

function resolutionToSeconds(resolution: string): number {
    const numericValue = parseInt(resolution.replace(/[a-zA-Z]/, ''));
    if (isNaN(numericValue)) return 60; // Default to 1 minute if parsing fails
    if (resolution.includes('D')) return numericValue * 24 * 60 * 60;
    if (resolution.includes('W')) return numericValue * 7 * 24 * 60 * 60;
    // Assuming minutes if no other suffix
    return numericValue * 60;
}
