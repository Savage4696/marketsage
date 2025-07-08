'use server';
/**
 * @fileOverview Flow to get simulated real-time market data.
 * This flow simulates fetching data from a real-time market data API.
 *
 * - getMarketData - Fetches market data for a list of symbols.
 * - GetMarketDataInput - The input type for the getMarketData function.
 * - GetMarketDataOutput - The return type for the getMarketData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketDataItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  change: z.number(),
});

const GetMarketDataInputSchema = z.object({
  symbols: z.array(z.string()).describe('An array of market symbols to get data for.'),
});
export type GetMarketDataInput = z.infer<typeof GetMarketDataInputSchema>;

const GetMarketDataOutputSchema = z.object({
  marketData: z.array(MarketDataItemSchema),
});
export type GetMarketDataOutput = z.infer<typeof GetMarketDataOutputSchema>;


// In a real application, this would be a database or an external API.
// We'll use a simple in-memory object to simulate data persistence between calls.
const marketDataStore: Record<string, { value: number; originalValue: number }> = {
  'NASDAQ': { value: 17857.02, originalValue: 17857.02 },
  'BTC/USD': { value: 67120.5, originalValue: 67120.5 },
  'EUR/USD': { value: 1.0712, originalValue: 1.0712 },
  'TSLA': { value: 184.88, originalValue: 184.88 },
};

const getMarketDataFlow = ai.defineFlow(
  {
    name: 'getMarketDataFlow',
    inputSchema: GetMarketDataInputSchema,
    outputSchema: GetMarketDataOutputSchema,
  },
  async ({ symbols }) => {
    // This is a simulation of calling a real-time data API.
    const newMarketData = symbols.map((symbol) => {
      const id = symbol.toLowerCase().replace('/', '-');
      let data = marketDataStore[symbol];

      if (!data) {
        const initialValue = Math.random() * 200;
        data = { value: initialValue, originalValue: initialValue };
        marketDataStore[symbol] = data;
      }
      
      const randomFactor = (Math.random() - 0.495) * 0.5;
      const newValue = data.value * (1 + randomFactor / 100);
      const change = ((newValue - data.originalValue) / data.originalValue) * 100;
      
      // Update the current value for the next call
      marketDataStore[symbol].value = newValue;

      return {
          id,
          name: symbol,
          value: newValue,
          change: change,
      };
    });

    return { marketData: newMarketData };
  }
);

export async function getMarketData(input: GetMarketDataInput): Promise<GetMarketDataOutput> {
  return getMarketDataFlow(input);
}
