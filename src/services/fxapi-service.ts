'use server';

type FxApiQuote = {
  timestamp: number;
  change: number;
  change_pct: number;
  price: number;
};

type FxApiResponse = {
  meta: {
    last_updated_at: string;
  };
  data: {
    [key: string]: FxApiQuote;
  };
  query?: {
    base_currency: string;
    currencies: string[];
  };
  message?: string;
};

const FXAPI_BASE_URL = 'https://api.fxapi.com/v1';

async function fetchFromFxApi(endpoint: string, params: Record<string, string>): Promise<any> {
  const apiKey = process.env.FXAPI_COM_API_KEY;
  if (!apiKey || apiKey === '') {
    console.warn('fxapi.com API key is not configured. Please add FXAPI_COM_API_KEY to your .env file.');
    throw new Error('FxApi.com API key is not configured.');
  }

  const url = new URL(`${FXAPI_BASE_URL}/${endpoint}`);
  url.search = new URLSearchParams(params).toString();

  try {
    const response = await fetch(url.toString(), {
      headers: {
        apikey: apiKey,
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    const data: FxApiResponse = await response.json();

    if (!response.ok || data.message) {
      const errorMsg = data.message || `API request failed with status ${response.status}`;
      console.error(`fxapi.com API request failed:`, errorMsg);
      throw new Error(`fxapi.com request failed: ${errorMsg}`);
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching from fxapi.com API:', error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('An unexpected error occurred while fetching from fxapi.com.');
  }
}

/**
 * Fetches the latest exchange rate data for a given pair.
 * @param from The base currency (e.g., 'EUR').
 * @param to The target currency (e.g., 'USD').
 * @returns An object with the latest price and 24h change percentage.
 */
export async function getLatestForexRate(from: string, to: string): Promise<FxApiQuote> {
    const response: FxApiResponse = await fetchFromFxApi('latest', {
        base_currency: from,
        currencies: to,
    });
    
    const quote = response.data[to];
    if (!quote) {
        throw new Error(`Could not find currency data for ${to} in fxapi.com response.`);
    }

    return quote;
}
