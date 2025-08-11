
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
    const data = await response.json();
    // Finnhub sometimes returns an error object with a 200 status code
    if (data.error) {
        console.error('Finnhub API returned an error:', data.error);
        throw new Error(`Finnhub API error: ${data.error}`);
    }
    return data;
  } catch (error) {
    console.error('Error fetching from Finnhub API:', error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('An unexpected error occurred while fetching from Finnhub.');
  }
}

function getFormattedDate(date: Date): string {
    return date.toISOString().split('T')[0];
}

export async function fetchNewsFromFinnhub(query: string) {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(toDate.getDate() - 7);

    return await fetchFromFinnhub('company-news', {
        symbol: query,
        from: getFormattedDate(fromDate),
        to: getFormattedDate(toDate),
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
  let from;

  // Calculate the 'from' timestamp based on the resolution and count.
  // This is an estimation; the API will return up to 'count' candles from 'from' to 'to'.
  const now = new Date();
  if (resolution === 'D') {
    // For daily, estimate by subtracting days. Multiply by 1.5 to account for non-trading days.
    const fromDate = new Date(now.setDate(now.getDate() - Math.ceil(count * 1.5)));
    from = Math.floor(fromDate.getTime() / 1000);
  } else if (resolution === 'W') {
    // For weekly, estimate by subtracting weeks.
     const fromDate = new Date(now.setDate(now.getDate() - Math.ceil(count * 7 * 1.5)));
     from = Math.floor(fromDate.getTime() / 1000);
  } else {
    // For intraday, calculate based on seconds.
    const resolutionInSeconds = resolutionToSeconds(resolution);
    from = to - (count * resolutionInSeconds);
  }

  const data = await fetchFromFinnhub('stock/candle', {
    symbol,
    resolution,
    from: from.toString(),
    to: to.toString(),
  }) as Candle;

  if (data.s !== 'ok' || !data.c || data.c.length === 0) {
    throw new Error(`Failed to retrieve historical data for ${symbol}. The API may have returned an error, no data, or the symbol is invalid.`);
  }

  return data;
}

function resolutionToSeconds(resolution: string): number {
    const numericValue = parseInt(resolution.replace(/\D/g, ''));
    if (isNaN(numericValue)) return 60; // Default to 1 minute

    switch(resolution.replace(/[0-9]/g, '')) {
        case 'D': return numericValue * 24 * 60 * 60;
        case 'W': return numericValue * 7 * 24 * 60 * 60;
        case 'M': return numericValue * 30 * 24 * 60 * 60; // Approximation
        default: return numericValue * 60; // Assume minutes
    }
}
