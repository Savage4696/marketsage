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

    // Check if 'crypto' is one of the requested symbols/categories
    if (symbols.includes('crypto')) {
        const cryptoData = await getLatestCryptoListings(5); // Fetch top 5 cryptos
        marketData = marketData.concat(cryptoData.map(crypto => ({
            id: crypto.symbol.toLowerCase(),
            name: crypto.name,
            value: crypto.price,
            change: crypto.percent_change_24h,
        })));
    }

    // Handle other symbols (mocked data as before)
    const otherSymbols = symbols.filter(s => s !== 'crypto');
    if (otherSymbols.length > 0) {
        const mockData = otherSymbols.map((symbol) => {
            let baseValue = 0;
            if (symbol === 'NASDAQ') baseValue = 19900;
            if (symbol === 'EUR/USD') baseValue = 1.07;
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
