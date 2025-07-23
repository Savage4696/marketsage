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
  riskPercent: z.number().min(0.1).max(10).describe('The user-defined maximum risk percentage for the trade (e.g., 1 for 1%). This is a guide for risk appetite.'),
});

// Output schema for the trade recommendation
const TradeRecommendationSchema = z.object({
  signal: z.enum(['BUY', 'SELL', 'HOLD']).describe('The trade signal: BUY, SELL, or HOLD.'),
  entryPrice: z.number().describe('The suggested entry price for the trade. This could be the current market price or a nearby strategic level.'),
  stopLoss: z.number().describe('The calculated stop-loss price, placed at a technically sound level to manage risk.'),
  takeProfit: z.number().describe('The calculated take-profit price, targeting a logical level with a favorable risk/reward ratio.'),
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the recommendation.'),
  rationale: z.string().describe('A concise explanation of the reasoning behind the trade signal and the chosen price levels.'),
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
    Your task is to provide a clear, actionable, and justified trade recommendation for the given symbol, including optimal entry, stop-loss, and take-profit levels.

    **Symbol:** {{{symbol}}}
    **User's Maximum Risk Tolerance:** {{{riskPercent}}}% of trade value.

    Follow these steps with expert precision:
    1.  **Get Current Price:** Use the \`getCurrentPrice\` tool to get the latest real-time price for {{{symbol}}}. This is your primary reference point for analysis.
    2.  **Analyze Market Structure:** Perform a technical analysis of the current market. Identify key support/resistance levels, recent swing highs/lows, and volatility patterns.
    3.  **Generate Signal:** Based on your analysis of momentum and structure, determine the most probable short-term market direction. Issue a clear 'BUY', 'SELL', or 'HOLD' signal. If the market is too uncertain or sideways, choose 'HOLD'.
    4.  **Determine Optimal Trade Levels (for BUY or SELL signals):**
        *   **Entry Price:** Set this to the current market price you fetched.
        *   **Stop Loss:** Do not just calculate a simple percentage. Place the stop-loss at a *technically sound level* that invalidates the trade idea. For a 'BUY', this might be just below a recent swing low or key support. For a 'SELL', just above a recent swing high or key resistance. The distance to this level should ideally respect the user's {{{riskPercent}}}% risk tolerance, but prioritize the technically correct placement.
        *   **Take Profit:** Identify a logical price target for the trade. For a 'BUY', this could be the next major resistance level. For a 'SELL', the next major support level. Aim for at least a 1.5:1 reward-to-risk ratio, but adjust based on the market structure.
    5.  **Calculate for HOLD signal:** If the signal is 'HOLD', set entryPrice, stopLoss, and takeProfit to 0.
    6.  **Confidence Score:** Provide a confidence score from 0-100 on your recommendation's likelihood of success.
    7.  **Rationale:** Provide a brief, sharp rationale for your decision. Justify *why* you chose your specific entry, stop-loss, and take-profit levels based on your technical analysis (e.g., "Stop-loss placed below the recent support at $180 to protect against a minor pullback.").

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
