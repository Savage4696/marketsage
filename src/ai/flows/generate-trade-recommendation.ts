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

const getAnalysisTimeframesTool = ai.defineTool(
    {
        name: 'getAnalysisTimeframes',
        description: 'Determines the higher and lower timeframes to use for multi-timeframe analysis based on a primary timeframe. The goal is to establish a clear analytical hierarchy (e.g., Daily for trend, 4-Hour for setup, 1-Hour for entry).',
        inputSchema: z.object({
            primaryTimeframe: z.string().describe('The primary analysis timeframe, e.g., "D" for Daily, "240" for 4-Hour, "60" for 1-Hour.')
        }),
        outputSchema: z.object({
            higherTimeframe: z.string().describe('The suggested higher timeframe for establishing overall trend and context (e.g., "W" for Weekly).'),
            primaryTimeframe: z.string().describe('The primary timeframe for identifying the trade setup.'),
            lowerTimeframe: z.string().describe('The suggested lower timeframe for fine-tuning the entry point (e.g., "60" for 1-Hour).'),
        }),
    },
    async ({ primaryTimeframe }) => {
        // This logic is now AI-driven for more intelligent timeframe selection.
        const prompt = `Based on the primary trading timeframe of '${primaryTimeframe}', determine the optimal higher timeframe for trend context and a lower timeframe for entry precision.
        Follow these rules:
        - Higher timeframe should be 3-5x the primary.
        - Lower timeframe should be 1/3 to 1/5 of the primary.
        - Use standard chart resolutions: 1, 5, 15, 30, 60, 240, D, W, M.
        - Example: If primary is 'D', higher is 'W' and lower is '240' or '60'.
        - Example: If primary is '60', higher is '240' and lower is '15'.
        Return only the JSON object with the keys "higherTimeframe", "primaryTimeframe", and "lowerTimeframe".`;
        
        const { output } = await ai.generate({
            prompt,
            model: 'googleai/gemini-2.0-flash',
            output: {
                format: 'json',
                schema: z.object({
                    higherTimeframe: z.string(),
                    primaryTimeframe: z.string(),
                    lowerTimeframe: z.string(),
                })
            }
        });
        
        if (!output) {
            throw new Error("AI failed to determine analysis timeframes.");
        }
        return { ...output, primaryTimeframe };
    }
);

// Define the Genkit tool for fetching historical data
const getHistoricalDataTool = ai.defineTool(
  {
    name: 'getHistoricalData',
    description: 'Get historical candlestick (OHLCV) data for a financial symbol for various timeframes. Use this multiple times for different timeframes.',
    inputSchema: z.object({
      symbol: z.string().describe('The financial symbol (e.g., "NASDAQ:AAPL").'),
      resolution: z.string().describe('The timeframe resolution. Supported values: "1", "5", "15", "30", "60", "D", "W", "M".'),
      count: z.number().default(200).describe('The number of candles to retrieve, default is 200.'),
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
  timeframe: z.string().describe('The primary timeframe for the analysis (e.g., "D", "240", "60").'),
  riskPercent: z.number().min(0.1).max(10).describe('The user-defined maximum risk percentage for the trade.'),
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
  tools: [getCurrentPriceTool, getHistoricalDataTool, getAnalysisTimeframesTool],
  input: { schema: GenerateTradeRecommendationInputSchema },
  output: { schema: TradeRecommendationSchema },
  prompt: `
    You are a prudent and experienced technical strategist. Your primary goal is to identify high-probability trade setups while prioritizing risk management. A 'HOLD' recommendation is a critical and valid strategy when market conditions are unclear or risky.

    **Symbol:** {{{symbol}}}
    **Primary Timeframe:** {{{timeframe}}}
    **Max Risk:** {{{riskPercent}}}%

    **Execution Plan (Chain-of-Thought):**

    1.  **Determine Timeframes:** Call \`getAnalysisTimeframes\` with the primary timeframe '{{{timeframe}}}' to get the higher, primary, and lower timeframes for a multi-timeframe analysis.

    2.  **Fetch Data:** Call \`getCurrentPrice\` for the live price. Then, call \`getHistoricalData\` three times to fetch data for the higher, primary, and lower timeframes you determined.

    3.  **Analyze the Market (Internal Monologue):**
        *   **Context (Higher Timeframe):** What is the dominant trend? Is it clearly bullish, bearish, or ranging? Identify major support and resistance zones that could influence the trade.
        *   **Setup (Primary Timeframe):** Is there a clear, high-probability pattern forming (e.g., consolidation near support, a flag, a breakout)? Are indicators like RSI or MACD confirming the pattern or showing divergence?
        *   **Trigger (Lower Timeframe):** Is there a specific confirmation for entry? (e.g., a bullish engulfing candle, a break of a micro-trendline). This should confirm the setup from the primary timeframe.

    4.  **Formulate Recommendation:**
        *   **Signal:** Based on your multi-timeframe analysis, decide 'BUY', 'SELL', or 'HOLD'.
        *   **If a 'BUY' or 'SELL' signal is clear:**
            *   **Entry Price:** The current market price or a strategic limit order price.
            *   **Stop Loss:** Place this at a technically sound level that *invalidates the trade idea*. For a BUY, this is below a key support level. For a SELL, above key resistance.
            *   **Take Profit:** Target a logical level with at least a 1.5:1 reward-to-risk ratio. Identify the next major support/resistance.
            *   **Rationale:** Briefly and confidently explain your reasoning. Reference your multi-timeframe analysis. Example: "Bullish trend on Weekly, price consolidating above 50-day MA on Daily, and a breakout confirmed on the 1-hour chart."
        *   **If conditions are not clear, 'HOLD' is the correct signal:**
            *   Set entryPrice, stopLoss, and takeProfit to 0.
            *   **Rationale:** This is the most important part. Clearly explain *why* you are recommending a HOLD. Example: "Price is caught between major support and resistance on the Daily chart with conflicting RSI and MACD signals on the 4-hour, indicating market indecision. Await a clear break before committing."
        *   **Confidence:** Score your confidence in the setup (0-100). For a HOLD, this score might reflect the confidence in the *indecision* itself.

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
