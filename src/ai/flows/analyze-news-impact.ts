'use server';

/**
 * @fileOverview A flow to analyze a news article and determine its potential market impact.
 *
 * - analyzeNewsImpact - Analyzes a news article for market impact.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { AnalyzeNewsImpactInput, AnalyzeNewsImpactOutput } from '@/lib/types';

const AnalyzeNewsImpactInputSchema = z.object({
  title: z.string().describe('The title of the news article.'),
  content: z.string().describe('The content or summary of the news article. This can be a snippet.'),
  marketCategories: z.array(z.string()).describe('The market categories to focus the analysis on (e.g., crypto, stocks).'),
});

const AnalyzeNewsImpactOutputSchema = z.object({
  impactAnalysis: z.string().describe('A concise analysis of how the news might impact the specified markets.'),
  sentiment: z.enum(['positive', 'negative', 'neutral']).describe('The overall market sentiment derived from the news (positive, negative, or neutral).'),
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the analysis provided.'),
  riskLevel: z.enum(['low', 'moderate', 'high']).describe('The estimated risk level associated with the news volatility.'),
  trend: z.enum(['uptrend', 'downtrend', 'sideways', 'consolidation', 'volatile']).describe('The predicted market trend based on the news.'),
});

export async function analyzeNewsImpact(input: AnalyzeNewsImpactInput): Promise<AnalyzeNewsImpactOutput> {
  return analyzeNewsImpactFlow(input);
}

const analyzeNewsImpactPrompt = ai.definePrompt({
  name: 'analyzeNewsImpactPrompt',
  input: { schema: AnalyzeNewsImpactInputSchema },
  output: { schema: AnalyzeNewsImpactOutputSchema },
  prompt: `You are an expert financial analyst AI. Analyze the following news article and provide insights on its potential impact on the specified market categories.

  Market Categories to Analyze: {{#each marketCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Article Title: {{{title}}}
  Article Content/Summary: {{{content}}}

  Based on this information, perform the following tasks and provide your response in the required JSON format:
  1.  **Impact Analysis:** Provide a concise but insightful analysis explaining why and how this news could affect the markets. Focus on the most likely outcomes.
  2.  **Sentiment:** Determine the overall sentiment (positive, negative, or neutral) regarding its impact on the specified financial markets.
  3.  **Confidence Score:** Provide a confidence score from 0-100 representing how certain you are about your analysis.
  4.  **Risk Level:** Assess the market volatility introduced by this news and classify the risk as 'low', 'moderate', or 'high'.
  5.  **Predicted Trend:** Predict the likely market trend following this news. Choose from 'uptrend', 'downtrend', 'sideways', 'consolidation', or 'volatile'.
  `,
});

const analyzeNewsImpactFlow = ai.defineFlow(
  {
    name: 'analyzeNewsImpactFlow',
    inputSchema: AnalyzeNewsImpactInputSchema,
    outputSchema: AnalyzeNewsImpactOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeNewsImpactPrompt(input);
    return output!;
  }
);
