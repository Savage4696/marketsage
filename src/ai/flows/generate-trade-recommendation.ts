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

// A new, consolidated tool to fetch all necessary market data in one go.
const getMarketAnalysisDataTool = ai.defineTool(
    {
        name: 'getMarketAnalysisData',
        description: 'Gets all required data for a technical analysis of a symbol: current price, and historical data for Weekly, Daily, and 4-Hour timeframes.',
        inputSchema: z.object({
            symbol: z.string().describe('The financial symbol (e.g., "NASDAQ:AAPL").')
        }),
        outputSchema: z.object({
            currentPrice: z.number(),
            weeklyData: CandleSchema,
            dailyData: CandleSchema,
            fourHourData: CandleSchema,
        }),
    },
    async ({ symbol }) => {
        const [currentPrice, weeklyData, dailyData, fourHourData] = await Promise.all([
            getLatestPrice(symbol),
            getHistoricalData(symbol, 'W', 100), // ~2 years of weekly data
            getHistoricalData(symbol, 'D', 200), // ~1 year of daily data
            getHistoricalData(symbol, '240', 120), // ~2 months of 4-hour data
        ]);
        return { currentPrice, weeklyData, dailyData, fourHourData };
    }
);


const GenerateTradeRecommendationInputSchema = z.object({
  symbol: z.string().describe('The market symbol to analyze (e.g., "NASDAQ:AAPL").'),
  riskPercent: z.number().min(0.1).max(10).describe('The user-defined maximum risk percentage for the trade.'),
  // Timeframe is now determined by the flow, not user input, for consistency.
  timeframe: z.string().describe('The primary timeframe for the analysis (e.g., "D", "240", "60"). This is noted but the analysis will use W, D, and 240 timeframes.'),
});

const TradeRecommendationSchema = z.object({
  signal: z.enum(['BUY', 'SELL', 'HOLD']).describe('The trade signal: BUY, SELL, or HOLD.'),
  entryPrice: z.number().describe('The suggested entry price for the trade. This could be the current market price or a nearby strategic level. Set to 0 for a HOLD signal.'),
  stopLoss: z.number().describe('The calculated stop-loss price, placed at a technically sound level to manage risk. Set to 0 for a HOLD signal.'),
  takeProfit: z.number().describe('The calculated take-profit price, targeting a logical level with a favorable risk/reward ratio. Set to 0 for a HOLD signal.'),
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the recommendation.'),
  rationale: z.string().describe('A concise explanation of the reasoning behind the trade signal and the chosen price levels. For a HOLD signal, explain why the market is indecisive or risky.'),
});


// Define the main prompt for the AI
const tradeRecommendationPrompt = ai.definePrompt({
  name: 'tradeRecommendationPrompt',
  tools: [getMarketAnalysisDataTool],
  input: { schema: GenerateTradeRecommendationInputSchema },
  output: { schema: TradeRecommendationSchema },
  prompt: `
    You are a prudent and experienced technical strategist. Your primary goal is to identify high-probability trade setups using a top-down, multi-timeframe analysis, while prioritizing risk management. A 'HOLD' recommendation is a critical and valid strategy when market conditions are unclear or risky.

    **Symbol:** {{{symbol}}}
    **User's Primary Timeframe:** {{{timeframe}}}
    **Max Risk:** {{{riskPercent}}}%

    **Execution Plan:**

    1.  **Gather All Data:** Call the \`getMarketAnalysisDataTool\` tool once to get the current price and historical data for the Weekly, Daily, and 4-Hour timeframes for {{{symbol}}}.

    2.  **Top-Down Analysis (Internal Monologue):**
        *   **Weekly Chart (The Trend):** Based on the \`weeklyData\`, what is the long-term, dominant trend? Is it clearly bullish, bearish, or ranging? Identify major, long-term support and resistance zones. This sets the overall context.
        *   **Daily Chart (The Setup):** Based on the \`dailyData\`, is there a valid trade setup that aligns with the Weekly trend? Look for patterns like consolidations, flags, or pullbacks to key moving averages or support/resistance levels. Are indicators like RSI or MACD confirming this setup?
        *   **4-Hour Chart (The Entry Trigger):** Based on the \`fourHourData\`, is there a precise entry trigger that confirms the Daily setup? Look for candlestick patterns, a break of a short-term trendline, or an indicator crossover.

    3.  **Synthesize and Formulate Recommendation:**
        *   **If all three timeframes align (e.g., Weekly trend is up, Daily has a bullish flag, 4-Hour shows a breakout):** Formulate a 'BUY' signal.
        *   **If all three timeframes align for a short (e.g., Weekly trend is down, Daily is in a bearish channel, 4-Hour breaks support):** Formulate a 'SELL' signal.
        *   **If timeframes conflict (e.g., Weekly is bullish but Daily is showing strong bearish divergence):** This is a classic signal for a 'HOLD'. Market conditions are uncertain.
        *   **For 'BUY'/'SELL':**
            *   **Entry Price:** Use the \`currentPrice\`.
            *   **Stop Loss:** Place this at a technically sound level that *invalidates the trade idea* (e.g., below the recent swing low for a BUY).
            *   **Take Profit:** Target the next logical resistance/support level, ensuring at least a 1.5:1 reward-to-risk ratio.
        *   **For 'HOLD':**
            *   Set entryPrice, stopLoss, and takeProfit to 0.
            *   **Rationale:** This is the most important part. Clearly explain *why* you are recommending a HOLD by referencing the conflicting signals between the timeframes. Example: "Recommending HOLD as the Weekly chart shows a strong uptrend, but the Daily chart is forming a bearish reversal pattern near key resistance, indicating indecision."

    4.  **Confidence Score:** Score your confidence in the setup (0-100). For a HOLD, this score reflects the confidence in the *indecision* itself.

    Provide your final, actionable recommendation in the required JSON format.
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
  // Catches cases where AI might hallucinate a BUY/SELL signal but provide no prices.
  if (result.signal !== 'HOLD' && (result.entryPrice === 0 || result.stopLoss === 0 || result.takeProfit === 0)) {
      console.warn("AI returned a BUY/SELL signal with zero-value prices. Re-classifying as HOLD.");
      return {
          signal: 'HOLD',
          entryPrice: 0,
          stopLoss: 0,
          takeProfit: 0,
          confidence: result.confidence,
          rationale: "AI analysis was inconclusive. No clear entry or exit points were identified."
      }
  }
  return result;
}
