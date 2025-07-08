'use server';
/**
 * @fileOverview Flow to get real-time market data.
 *
 * - getMarketData - Fetches market data for a list of symbols.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { GetMarketDataInput, GetMarketDataOutput, MarketDataItem } from '@/lib/types';

// Zod schemas are still needed for Genkit flow and prompt definitions.
const MarketDataItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  change: z.number(),
});

const GetMarketDataInputSchema = z.object({
  symbols: z.array(z.string()).describe('An array of market symbols to get data for.'),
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
    // NOTE: Using an LLM for real-time financial data is inefficient and can quickly
    // exhaust API rate limits, as you've seen. This flow now generates mock data
    // to keep the application functional without consuming your daily quota.
    // For a production app, this should be replaced with a dedicated financial data API.

    const marketData: MarketDataItem[] = symbols.map((symbol) => {
        let baseValue = 0;
        // Set some realistic base values for mock data
        if (symbol === 'NASDAQ') baseValue = 19900;
        if (symbol === 'BTC/USD') baseValue = 65000;
        if (symbol === 'EUR/USD') baseValue = 1.07;
        if (symbol === 'TSLA') baseValue = 180;
        
        // Generate some random fluctuation
        const value = baseValue * (1 + (Math.random() - 0.5) * 0.05); // +/- 5% fluctuation
        const change = (Math.random() - 0.5) * 4; // +/- 2% change

      return {
        id: symbol.toLowerCase().replace('/', '-'),
        name: symbol,
        value: value,
        change: change,
      };
    });

    return { marketData };
  }
);

export async function getMarketData(input: GetMarketDataInput): Promise<GetMarketDataOutput> {
  return getMarketDataFlow(input);
}
