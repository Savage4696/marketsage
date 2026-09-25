'use server';

import type { CryptoListing } from '@/lib/types';

type CmcQuote = {
    price: number;
    percent_change_24h: number;
};

type CmcListing = {
    id: number;
    name: string;
    symbol: string;
    slug: string;
    quote: {
        USD: CmcQuote;
    };
};

type CmcApiResponse = {
    status: {
        timestamp: string;
        error_code: number;
        error_message: string | null;
        elapsed: number;
        credit_count: number;
        notice: string | null;
    };
    data: CmcListing[];
};

const COINMARKETCAP_API_URL = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest';

async function fetchFromCoinMarketCap(params: Record<string, string>): Promise<CmcApiResponse> {
    const apiKey = process.env.COINMARKETCAP_API_KEY;

    if (!apiKey || apiKey === '') {
        console.warn('CoinMarketCap API key is not configured. Please add COINMARKETCAP_API_KEY to your .env file.');
        throw new Error('CoinMarketCap API key not configured.');
    }

    const url = new URL(COINMARKETCAP_API_URL);
    url.search = new URLSearchParams(params).toString();

    try {
        const response = await fetch(url.toString(), {
            headers: {
                'X-CMC_PRO_API_KEY': apiKey,
                'Accept': 'application/json',
            },
            next: { revalidate: 300 } // Cache for 5 minutes
        });

        const data = await response.json();

        if (!response.ok) {
            const errorMsg = data.status?.error_message || 'An unknown error occurred';
            console.error(`CoinMarketCap API request failed with status: ${response.status}`, errorMsg);
            throw new Error(`CoinMarketCap API request failed: ${errorMsg}`);
        }
        return data as CmcApiResponse;

    } catch (error) {
        console.error('Error fetching from CoinMarketCap API:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred while fetching from CoinMarketCap.');
    }
}

import { getAnkrTokenPrice } from '@/services/ankr-service';

export async function getLatestCryptoListings(limit: number = 10): Promise<CryptoListing[]> {
    try {
        const response = await fetchFromCoinMarketCap({
            start: '1',
            limit: limit.toString(),
            convert: 'USD',
        });

        if (response.data) {
            return response.data.map((listing: CmcListing) => ({
                name: listing.name,
                symbol: listing.symbol,
                price: listing.quote.USD.price,
                percent_change_24h: listing.quote.USD.percent_change_24h,
            }));
        }
    } catch (e) {
        console.warn('CoinMarketCap failed, falling back to Ankr Web3 RPC:', e);
    }

    // Fallback using Ankr Web3 API
    const defaultTokens = [
        { symbol: 'BTC', name: 'Bitcoin', defaultPrice: 64250.00, change: 2.15 },
        { symbol: 'ETH', name: 'Ethereum', defaultPrice: 3450.80, change: 1.84 },
        { symbol: 'SOL', name: 'Solana', defaultPrice: 148.50, change: 4.12 },
        { symbol: 'BNB', name: 'Binance Coin', defaultPrice: 578.20, change: 0.95 },
        { symbol: 'AVAX', name: 'Avalanche', defaultPrice: 28.40, change: -1.05 },
    ].slice(0, limit);

    const listings = await Promise.all(
        defaultTokens.map(async (token) => {
            const ankrPrice = await getAnkrTokenPrice(token.symbol);
            return {
                name: token.name,
                symbol: token.symbol,
                price: ankrPrice ?? token.defaultPrice,
                percent_change_24h: token.change,
            };
        })
    );

    return listings;
}

