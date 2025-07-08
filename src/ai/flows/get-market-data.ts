'use server';
/**
 * @fileOverview Flow to get real-time market data using an AI model.
 *
 * - getMarketData - Fetches market data for a list of symbols.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { GetMarketDataInput, GetMarketDataOutput } from '@/lib/types';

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

const SingleMarketDataSchema = z.object({
    value: z.number().describe("The current market price of the symbol."),
    change: z.number().describe("The percentage change. For indices, it's the daily change. For currencies/stocks, it's the 24h change.")
});

const getMarketValuePrompt = ai.definePrompt({
    name: 'getMarketValuePrompt',
    input: { schema: z.string() },
    output: { schema: SingleMarketDataSchema },
    prompt: `You are a financial data service. Access the most recent data for the following symbol and provide its current market price and percentage change.
    
    Symbol: {{{prompt}}}
    
    - For stock tickers (e.g., TSLA) and currency pairs (e.g., BTC/USD, EUR/USD), provide the 24-hour percentage change.
    - For market indices (e.g., NASDAQ), provide the percentage change for the current trading day.
    `,
});

const getMarketDataFlow = ai.defineFlow(
  {
    name: 'getMarketDataFlow',
    inputSchema: GetMarketDataInputSchema,
    outputSchema: GetMarketDataOutputSchema,
  },
  async ({ symbols }) => {
    // Note: Using an LLM for real-time data is unconventional and may be slow or less accurate.
    // A dedicated financial data API is recommended for production use.
    
    const marketDataPromises = symbols.map(async (symbol) => {
      try {
        const { output } = await getMarketValuePrompt(symbol);
        if (output) {
            return {
              id: symbol.toLowerCase().replace('/', '-'),
              name: symbol,
              value: output.value,
              change: output.change,
            };
        }
      } catch (error) {
          console.error(`Failed to fetch data for symbol ${symbol}:`, error);
      }
      // Return a default object on failure to avoid breaking the frontend
      return {
        id: symbol.toLowerCase().replace('/', '-'),
        name: symbol,
        value: 0,
        change: 0,
      };
    });

    const newMarketData = await Promise.all(marketDataPromises);
    
    // Filter out items where data fetching failed
    return { marketData: newMarketData.filter(item => item.value !== 0 || item.change !== 0) };
  }
);

export async function getMarketData(input: GetMarketDataInput): Promise<GetMarketDataOutput> {
  return getMarketDataFlow(input);
}
