'use server';
/**
 * @fileOverview AI-powered real-time market analysis flow that provides trend predictions based on news analysis.
 *
 * - realtimeMarketAnalysis - Analyzes news sources to predict market trends.
 * - RealtimeMarketAnalysisInput - Input schema for market analysis.
 * - RealtimeMarketAnalysisOutput - Output schema with trend predictions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RealtimeMarketAnalysisInputSchema = z.object({
  newsSummary: z
    .string()
    .describe('A summary of recent news articles related to the market.'),
  marketCategories: z
    .string()
    .describe('The market categories to analyze (e.g., crypto, forex, stocks).'),
});
export type RealtimeMarketAnalysisInput = z.infer<
  typeof RealtimeMarketAnalysisInputSchema
>;

const TrendPredictionSchema = z.enum(['uptrend', 'downtrend', 'sideways']);

const RealtimeMarketAnalysisOutputSchema = z.object({
  trendPrediction: TrendPredictionSchema.describe(
    'The predicted market trend (uptrend, downtrend, or sideways).'
  ),
  analysisSummary: z
    .string()
    .describe('A summary of the analysis leading to the trend prediction.'),
  riskAssessment: z.string().describe('An assessment of the risks involved.'),
});
export type RealtimeMarketAnalysisOutput = z.infer<
  typeof RealtimeMarketAnalysisOutputSchema
>;

export async function realtimeMarketAnalysis(
  input: RealtimeMarketAnalysisInput
): Promise<RealtimeMarketAnalysisOutput> {
  return realtimeMarketAnalysisFlow(input);
}

const realtimeMarketAnalysisPrompt = ai.definePrompt({
  name: 'realtimeMarketAnalysisPrompt',
  input: {schema: RealtimeMarketAnalysisInputSchema},
  output: {schema: RealtimeMarketAnalysisOutputSchema},
  prompt: `You are an AI market analyst providing real-time analysis and trend predictions.

  Based on the following news summary and specified market categories, analyze the information and predict the market trend.
  The trend can be 'uptrend', 'downtrend', or 'sideways'. Also, provide a summary of your analysis and a risk assessment.

  Market Categories: {{{marketCategories}}}
  News Summary: {{{newsSummary}}}
  `,
});

const realtimeMarketAnalysisFlow = ai.defineFlow(
  {
    name: 'realtimeMarketAnalysisFlow',
    inputSchema: RealtimeMarketAnalysisInputSchema,
    outputSchema: RealtimeMarketAnalysisOutputSchema,
  },
  async input => {
    const {output} = await realtimeMarketAnalysisPrompt(input);
    return output!;
  }
);
