
'use server';
/**
 * @fileOverview Flow to get real-time market data.
 *
 * - getMarketData - Fetches market data for a list of symbols.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { GetMarketDataInput, GetMarketDataOutput, MarketDataItem } from '@/lib/types';
import { getLatestCryptoListings } from '@/services/coinmarketcap-service';
import { getForexDaily } from '@/services/alphavantage-service';


// Zod schemas are still needed for Genkit flow and prompt definitions.
const MarketDataItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  change: z.number(),
});

const GetMarketDataInputSchema = z.object({
  symbols: z.array(z.string()).describe('An array of market symbols or categories to get data for.'),
});

const GetMarketDataOutputSchema = z.object({
  marketData: z.array(MarketDataItemSchema),
});


const getMarketDataFlow = ai.defineFlow(
  {
    name: 'getMarketDataFlow',
    inputSchema: GetMarketDataInputSchema,
    outputSchema: GetMarketDataOutputSchema,
  },
  async ({ symbols }) => {
    let marketData: MarketDataItem[] = [];
    let remainingSymbols = [...symbols];

    // Check if 'crypto' is one of the requested symbols/categories
    if (remainingSymbols.includes('crypto')) {
        try {
            const cryptoData = await getLatestCryptoListings(5); // Fetch top 5 cryptos
            marketData = marketData.concat(cryptoData.map(crypto => ({
                id: crypto.symbol.toLowerCase(),
                name: crypto.name,
                value: crypto.price,
                change: crypto.percent_change_24h,
            })));
        } catch (e) {
            console.error("Failed to fetch crypto data:", e);
        }
        remainingSymbols = remainingSymbols.filter(s => s !== 'crypto');
    }

    // Handle Forex symbols
    const forexSymbols = remainingSymbols.filter(s => s.includes('/'));
    if (forexSymbols.length > 0) {
        const forexDataPromises = forexSymbols.map(async (symbol) => {
            const [from, to] = symbol.split('/');
            try {
                const data = await getForexDaily(from, to);
                return {
                    id: symbol.toLowerCase().replace('/', '-'),
                    name: symbol,
                    value: parseFloat(data['5. Exchange Rate']),
                    // AlphaVantage free tier doesn't provide change, so we mock it.
                    change: (Math.random() - 0.5) * 0.4,
                };
            } catch (e) {
                console.error(`Failed to fetch forex data for ${symbol}:`, e);
                return null; // Return null on failure
            }
        });
        const forexResults = await Promise.all(forexDataPromises);
        marketData = marketData.concat(forexResults.filter(Boolean) as MarketDataItem[]);
        remainingSymbols = remainingSymbols.filter(s => !s.includes('/'));
    }


    // Handle other symbols (mocked data as before)
    if (remainingSymbols.length > 0) {
        const mockData = remainingSymbols.map((symbol) => {
            let baseValue = 0;
            if (symbol === 'NASDAQ') baseValue = 19900;
            if (symbol === 'TSLA') baseValue = 180;
            
            const value = baseValue * (1 + (Math.random() - 0.5) * 0.05); // +/- 5%
            const change = (Math.random() - 0.5) * 4; // +/- 2%

            return {
                id: symbol.toLowerCase().replace('/', '-'),
                name: symbol,
                value: value,
                change: change,
            };
        });
        marketData = marketData.concat(mockData);
    }
    
    return { marketData };
  }
);

export async function getMarketData(input: GetMarketDataInput): Promise<GetMarketDataOutput> {
  return getMarketDataFlow(input);
}
