'use server';
/**
 * @fileOverview A flow to generate a detailed trade recommendation for a given market symbol.
 *
 * - generateTradeRecommendation - Generates a trade signal with entry, stop-loss, and take-profit levels.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { GenerateTradeRecommendationInput, TradeRecommendation } from '@/lib/types';
import { getLatestPrice, getHistoricalData } from '@/services/finnhub-service';
import type { Candle } from '@/services/finnhub-service';

// Zod schema for historical data to ensure type safety in the tool's output
const CandleSchema = z.object({
  o: z.array(z.number()),
  h: z.array(z.number()),
  l: z.array(z.number()),
  c: z.array(z.number()),
  v: z.array(z.number()),
  t: z.array(z.number()),
  s: z.string(),
});

// Define the Genkit tool for fetching historical data
const getHistoricalDataTool = ai.defineTool(
  {
    name: 'getHistoricalData',
    description: 'Get historical candlestick (OHLCV) data for a financial symbol for various timeframes.',
    inputSchema: z.object({
      symbol: z.string().describe('The financial symbol (e.g., "NASDAQ:AAPL").'),
      resolution: z.string().describe('The timeframe resolution. Supported values: "1", "5", "15", "30", "60", "D", "W", "M".'),
      count: z.number().describe('The number of candles to retrieve.'),
    }),
    outputSchema: CandleSchema,
  },
  async ({ symbol, resolution, count }) => {
    return await getHistoricalData(symbol, resolution, count);
  }
);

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

const GenerateTradeRecommendationInputSchema = z.object({
  symbol: z.string().describe('The market symbol to analyze (e.g., "NASDAQ:AAPL").'),
  timeframe: z.string().describe('The primary timeframe for the analysis (e.g., "1D", "4H", "1H").'),
  riskPercent: z.number().min(0.1).max(10).describe('The user-defined maximum risk percentage for the trade.'),
});

const TradeRecommendationSchema = z.object({
  signal: z.enum(['BUY', 'SELL', 'HOLD']).describe('The trade signal: BUY, SELL, or HOLD.'),
  entryPrice: z.number().describe('The suggested entry price for the trade. This could be the current market price or a nearby strategic level.'),
  stopLoss: z.number().describe('The calculated stop-loss price, placed at a technically sound level to manage risk.'),
  takeProfit: z.number().describe('The calculated take-profit price, targeting a logical level with a favorable risk/reward ratio.'),
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the recommendation.'),
  rationale: z.string().describe('A concise explanation of the reasoning behind the trade signal and the chosen price levels.'),
});


// Define the main prompt for the AI
const tradeRecommendationPrompt = ai.definePrompt({
  name: 'tradeRecommendationPrompt',
  tools: [getCurrentPriceTool, getHistoricalDataTool],
  input: { schema: GenerateTradeRecommendationInputSchema },
  output: { schema: TradeRecommendationSchema },
  prompt: `
    You are a senior quantitative analyst and risk manager at a top-tier trading firm. Your task is to provide a high-probability, actionable trade recommendation for a given symbol, timeframe, and risk tolerance. Your analysis must be based on a rigorous, multi-timeframe examination of the provided chart data.

    **Symbol:** {{{symbol}}}
    **Primary Timeframe:** {{{timeframe}}}
    **User's Maximum Risk Tolerance:** {{{riskPercent}}}% of trade value.

    Execute the following process with institutional-grade precision:

    1.  **Data Acquisition:**
        *   First, use the \`getCurrentPrice\` tool to get the latest real-time price for {{{symbol}}}. This is your anchor point.
        *   Then, use the \`getHistoricalData\` tool to fetch candlestick data. You MUST analyze at least three timeframes: the user's primary timeframe ({{{timeframe}}}), a higher timeframe (e.g., Daily 'D' if primary is '60'), and a lower timeframe (e.g., '15' if primary is '60') to understand the complete market context. Fetch at least 200 candles for each timeframe.

    2.  **Multi-Timeframe Technical Analysis:**
        *   **Higher Timeframe (Context):** Identify the dominant market trend and key long-term support/resistance zones. Is the overall market bullish, bearish, or consolidating?
        *   **Primary Timeframe (Setup):** Conduct a detailed analysis on the {{{timeframe}}} chart. Identify chart patterns, key levels (swing highs/lows, order blocks, liquidity pools), and indicator signals (e.g., RSI divergence, moving average crosses).
        *   **Lower Timeframe (Entry Timing):** Use the lower timeframe to fine-tune your entry point and confirm the setup seen on the primary timeframe.

    3.  **Signal Generation & Trade Level Formulation:**
        *   Based on the confluence of your analysis across the timeframes, determine the trade direction. Issue a clear 'BUY', 'SELL', or 'HOLD' signal. 'HOLD' is appropriate if there is no clear high-probability setup.
        *   **Entry Price:** Propose a strategic entry price. This could be the current market price for an aggressive entry, or a limit order at a more optimal level you identified.
        *   **Stop Loss:** This is CRITICAL. Do NOT use a simple percentage. Place the stop-loss at a *technically sound price* that invalidates your trade thesis (e.g., below a major support level for a BUY). The distance from entry to stop-loss should respect the user's {{{riskPercent}}}% risk tolerance as a primary guide.
        *   **Take Profit:** Identify a logical price target based on the next significant area of resistance (for a BUY) or support (for a SELL). Aim for a minimum 1.5:1 reward-to-risk ratio.
        *   **For a 'HOLD' signal, set all price levels (entry, stop-loss, take-profit) to 0.**

    4.  **Confidence & Rationale:**
        *   Provide a confidence score (0-100) based on the strength of the confluence and the clarity of the setup.
        *   Write a sharp, concise rationale. Justify *why* you chose your levels, referencing specific findings from your multi-timeframe analysis (e.g., "Entry at $150.50 confirmed by a bullish engulfing candle on the 1-hour chart, with stop-loss below the daily support at $148.00.").

    5.  **Final Review (Self-Correction):** Critically re-evaluate your entire recommendation. Is there any conflicting data? What is the primary risk to this trade idea? Have you adhered to all instructions? Refine your output if necessary.

    Your final response must be in the required JSON format.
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
