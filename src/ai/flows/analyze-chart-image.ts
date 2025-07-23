'use server';

/**
 * @fileOverview Analyzes a user-uploaded market chart image to provide technical analysis.
 *
 * - analyzeChartImage - A function that analyzes a chart image.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { AnalyzeChartImageInput, AnalyzeChartImageOutput } from '@/lib/types';

const AnalyzeChartImageInputSchema = z.object({
  imageDataUri: z.string().describe("A data URI of the chart image to analyze. Must include MIME type, e.g., 'data:image/png;base64,...'"),
  prompt: z.string().optional().describe("An optional user prompt to guide the analysis, e.g., 'Focus on RSI divergence.'"),
});

const AnalyzeChartImageOutputSchema = z.object({
  analysis: z.string().describe('A detailed technical analysis of the provided chart image, including identified patterns, indicator readings, and potential price action.'),
});

export async function analyzeChartImage(input: AnalyzeChartImageInput): Promise<AnalyzeChartImageOutput> {
  return analyzeChartImageFlow(input);
}

const analyzeChartImagePrompt = ai.definePrompt({
  name: 'analyzeChartImagePrompt',
  input: { schema: AnalyzeChartImageInputSchema },
  output: { schema: AnalyzeChartImageOutputSchema },
  prompt: `You are an expert technical analyst specializing in financial chart interpretation. A user has provided an image of a market chart for your analysis. Your task is to perform a detailed technical breakdown.

  **User's Prompt (if any):** {{{prompt}}}

  **Your Analysis Must Include:**
  1.  **Pattern Recognition:** Identify any classic chart patterns visible (e.g., Head and Shoulders, Double Top/Bottom, Triangles, Flags).
  2.  **Indicator Analysis:** If technical indicators like RSI, MACD, Bollinger Bands, or moving averages are present, interpret their signals.
  3.  **Price Action & Candlesticks:** Analyze the recent candlestick patterns (e.g., Doji, Engulfing patterns) and overall price action (trend, support/resistance levels).
  4.  **Synthesis:** Combine these observations into a coherent analysis. Conclude with a potential outlook (bullish, bearish, neutral) and what key levels to watch.

  Provide a professional-grade analysis based *only* on the visual information in the chart.

  **Chart Image:**
  {{media url=imageDataUri}}
  `,
});

const analyzeChartImageFlow = ai.defineFlow(
  {
    name: 'analyzeChartImageFlow',
    inputSchema: AnalyzeChartImageInputSchema,
    outputSchema: AnalyzeChartImageOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeChartImagePrompt(input);
    if (!output) {
      throw new Error('The AI failed to generate a chart analysis.');
    }
    return output;
  }
);
