'use server';
/**
 * @fileOverview A flow to generate a detailed trade recommendation for a given market symbol.
 *
 * - generateTradeRecommendation - Generates a trade signal with entry, stop-loss, and take-profit levels.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { GenerateTradeRecommendationInput, TradeRecommendation } from '@/lib/types';
import { getLatestPrice } from '@/services/finnhub-service';

// Input schema for the trade recommendation flow
const GenerateTradeRecommendationInputSchema = z.object({
  symbol: z.string().describe('The market symbol to analyze (e.g., "NASDAQ:AAPL" or "BINANCE:BTCUSDT").'),
  riskPercent: z.number().min(0.1).max(10).describe('The user-defined risk percentage for the trade (e.g., 1 for 1%).'),
});

// Output schema for the trade recommendation
const TradeRecommendationSchema = z.object({
  signal: z.enum(['BUY', 'SELL', 'HOLD']).describe('The trade signal: BUY, SELL, or HOLD.'),
  entryPrice: z.number().describe('The suggested entry price for the trade.'),
  stopLoss: z.number().describe('The calculated stop-loss price to manage risk.'),
  takeProfit: z.number().describe('The calculated take-profit price for a favorable risk/reward ratio.'),
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the recommendation.'),
  rationale: z.string().describe('A concise explanation of the reasoning behind the trade signal.'),
});

// Define the Genkit tool for fetching the latest price
const getCurrentPriceTool = ai.defineTool(
  {
    name: 'getCurrentPrice',
    description: 'Get the most recent real-time price for a given financial symbol.',
    inputSchema: z.object({ symbol: z.string() }),
    outputSchema: z.number(),
  },
  async ({ symbol }) => {
    return await getLatestPrice(symbol);
  }
);

// Define the main prompt for the AI
const tradeRecommendationPrompt = ai.definePrompt({
  name: 'tradeRecommendationPrompt',
  tools: [getCurrentPriceTool],
  input: { schema: GenerateTradeRecommendationInputSchema },
  output: { schema: TradeRecommendationSchema },
  prompt: `
    You are an expert-level technical analyst and risk manager for a high-frequency trading firm.
    Your task is to provide a clear, actionable, and justified trade recommendation for the given symbol.

    **Symbol:** {{{symbol}}}
    **User's Risk Tolerance:** {{{riskPercent}}}%

    Follow these steps precisely:
    1.  **Get Current Price:** Use the \`getCurrentPrice\` tool to get the latest real-time price for {{{symbol}}}. This is your primary reference point.
    2.  **Analyze Market Context:** Based on the current price, perform a quick technical analysis. Consider momentum, recent volatility, and key support/resistance levels that might be nearby.
    3.  **Generate Signal:** Based on your analysis, determine the most probable short-term market direction. Issue a clear 'BUY', 'SELL', or 'HOLD' signal. If the market is too uncertain or sideways, choose 'HOLD'.
    4.  **Calculate Trade Levels (for BUY or SELL signals):**
        *   **Entry Price:** Set this to the current price you fetched.
        *   **Stop Loss:** Calculate the stop-loss price. For a 'BUY' signal, it should be {{{riskPercent}}}% below the entry price. For a 'SELL' signal, it should be {{{riskPercent}}}% above the entry price. This is critical for risk management.
        *   **Take Profit:** Calculate a take-profit level that provides a 2:1 reward-to-risk ratio. For a 'BUY' signal, the distance from entry to take-profit should be twice the distance from entry to stop-loss. For a 'SELL' signal, it should also be twice the distance, but in the downward direction.
    5.  **Calculate for HOLD signal:** If the signal is 'HOLD', set entryPrice, stopLoss, and takeProfit to 0.
    6.  **Confidence Score:** Provide a confidence score from 0-100 on your recommendation's likelihood of success.
    7.  **Rationale:** Provide a brief, sharp rationale for your decision. Mention the key factors (e.g., "strong bullish momentum," "breaking key resistance," "RSI indicates overbought").

    Your response must be in the required JSON format.
  `,
});

// The main flow function
const generateTradeRecommendationFlow = ai.defineFlow(
  {
    name: 'generateTradeRecommendationFlow',
    inputSchema: GenerateTradeRecommendationInputSchema,
    outputSchema: TradeRecommendationSchema,
  },
  async (input) => {
    const { output } = await tradeRecommendationPrompt(input);
    if (!output) {
      throw new Error('The AI failed to generate a trade recommendation.');
    }
    return output;
  }
);


export async function generateTradeRecommendation(input: GenerateTradeRecommendationInput): Promise<TradeRecommendation> {
  const result = await generateTradeRecommendationFlow(input);
  // Ensure we don't return a "HOLD" signal with valid prices, or vice versa
  if (result.signal === 'HOLD') {
    return { ...result, entryPrice: 0, stopLoss: 0, takeProfit: 0 };
  }
  return result;
}
